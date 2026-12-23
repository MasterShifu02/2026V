export type Point = { x: number; y: number };
export type Direction = "north" | "south" | "east" | "west";
export type Place = "house" | "train" | "box";

// One world unit is one pixel in winter.webp. A character's position is between its paws.
export const world = { width: 1402, height: 1122 };
export const start = { x: 665, y: 994 };
export const bed = { x: 550, y: start.y };
export const envelope = { x: bed.x - 82, y: bed.y - 8 };
export const track = { x: 672, y: 561, rx: 290, ry: 199 };
export const places: Record<Place, {
  name: string;
  action: string;
  stop: Point;
  face: Direction;
  hit: Point & { width: number; height: number };
}> = {
  house: {
    name: "Huset", action: "Gå inn i huset",
    stop: { x: 545, y: 314 }, face: "north",
    hit: { x: 373, y: 42, width: 398, height: 249 }
  },
  train: {
    name: "Toget", action: "Besøk perrongen",
    stop: { x: 670, y: 886 }, face: "north",
    hit: { x: 548, y: 748, width: 238, height: 77 }
  },
  box: {
    name: "Spilledåsen", action: "Åpne spilledåsen",
    stop: { x: 1074, y: 631 }, face: "east",
    hit: { x: 1124, y: 425, width: 184, height: 248 }
  }
};
export const placeIds = Object.keys(places) as Place[];
export const lamps = [
  [222, 451], [413, 835], [866, 852], [988, 272], [567, 787], [768, 787]
];

export function distance(a: Point, b: Point) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function nearby(point: Point) {
  return placeIds.find(id => distance(point, places[id].stop) <= 65);
}

// Follow the irregular forest edge, cabin steps, music box stump and snow banks.
const clearing = [
  [145, 493], [190, 396], [270, 362], [303, 307], [374, 313],
  [387, 281], [481, 281], [502, 298], [599, 298], [606, 276],
  [711, 276], [792, 237], [828, 236], [950, 263], [1029, 225],
  [1066, 310], [1116, 381], [1180, 414], [1110, 522], [1100, 665],
  [1157, 692], [1071, 757], [1043, 822], [945, 889], [935, 955],
  [830, 1014], [773, 1088], [564, 1088], [504, 994], [377, 955],
  [350, 900], [328, 837], [249, 780], [207, 675], [137, 599]
];

function insideClearing({ x, y }: Point) {
  // An odd number of intersections of a horizontal ray means we are inside.
  let inside = false;
  let [ax, ay] = clearing[clearing.length - 1];
  for (const [bx, by] of clearing) {
    if ((ay > y) !== (by > y) && x < ax + (y - ay) * (bx - ax) / (by - ay)) inside = !inside;
    ax = bx;
    ay = by;
  }
  return inside;
}

const obstacles = [
  { x: bed.x, y: bed.y - 14, halfWidth: 72, halfHeight: 60 },
  { x: 668, y: 796, halfWidth: 136, halfHeight: 36 }, // platform
  ...lamps.map(([x, y]) => ({ x, y: y + 36, halfWidth: 34, halfHeight: 46 }))
];

// Check whole segments so even a long shortcut cannot clip a lamp corner between frames.
function blocked(from: Point, to: Point) {
  const dx = to.x - from.x, dy = to.y - from.y;
  for (const { x, y, halfWidth, halfHeight } of obstacles) {
    if (Math.min(from.x, to.x) > x + halfWidth || Math.max(from.x, to.x) < x - halfWidth ||
        Math.min(from.y, to.y) > y + halfHeight || Math.max(from.y, to.y) < y - halfHeight) continue;
    const cross = dx * (y - from.y) - dy * (x - from.x);
    if (Math.abs(cross) <= Math.abs(dx) * halfHeight + Math.abs(dy) * halfWidth) return true;
  }

  // Scale the track to a unit circle, then find the closest point on the segment.
  const rx = track.rx + 44, ry = track.ry + 29;
  const x = (from.x - track.x) / rx, y = (from.y - track.y) / ry;
  const u = dx / rx, v = dy / ry;
  const t = Math.max(0, Math.min(1, -(x * u + y * v) / (u * u + v * v || 1)));
  return (x + t * u) ** 2 + (y + t * v) ** 2 <= 1;
}

export function canWalk(point: Point) {
  return insideClearing(point) && !blocked(point, point);
}

export function clearLine(from: Point, to: Point) {
  if (blocked(from, to) || !insideClearing(to)) return false;
  // Both ends are in the clearing. A crossing of the forest edge would take us outside.
  const dx = to.x - from.x, dy = to.y - from.y;
  let [ax, ay] = clearing[clearing.length - 1];
  for (const [bx, by] of clearing) {
    const cross = dx * (by - ay) - dy * (bx - ax);
    if (cross !== 0) {
      const t = ((ax - from.x) * (by - ay) - (ay - from.y) * (bx - ax)) / cross;
      const u = ((ax - from.x) * dy - (ay - from.y) * dx) / cross;
      if (t > 0 && t < 1 && u >= 0 && u <= 1) return false;
    }
    ax = bx;
    ay = by;
  }
  return true;
}
