import { personalize } from "../../../../app/profile";
import { makeRouter } from "../path";
import { Walk } from "../walk";
import { distance, type Direction, type Point } from "../world";

export const room = { width: 1416, height: 941 };
export const entrance = { x: room.width / 2, y: 810 };

// Coordinates refer to Freia's paws. Allow a passage to the picture on the
// right of the tripod and leave the length of the record bench accessible.
const furniture = [
  [0, 0, 456, 355],         // bed
  [592, 0, 814, 351],       // telescope
  [1008, 0, 1184, 437],     // globe
  [1234, 0, 1416, 363],     // wall
  [0, 350, 183, 572],       // stove
  [0, 410, 298, 540],       // wood
  [0, 572, 221, 752],       // chair
  [0, 615, 404, 765],       // journal
  [0, 744, 186, 941],       // plant
  [894, 455, 1416, 641],    // workbench
  [1182, 363, 1416, 941],   // lamp, record player and bag
  [444, 800, 588, 941],    // slippers
  [856, 777, 1046, 941],    // glitter box
  [1082, 812, 1182, 941]    // milk bowl
];

// Test the whole segment against the edges and normal of each rectangle.
// Both manual steps and long pathfinding shortcuts must clear the corners.
export function clearFloor(a: Point, b: Point) {
  if (b.x < 75 || b.x > room.width - 76 || b.y < 330 || b.y > 863) return false;
  const dx = b.x - a.x, dy = b.y - a.y;
  for (const [left, top, right, bottom] of furniture) {
    if (Math.max(a.x, b.x) < left || Math.min(a.x, b.x) > right ||
        Math.max(a.y, b.y) < top || Math.min(a.y, b.y) > bottom) continue;
    const cross = dx * (top + bottom - 2 * a.y) - dy * (left + right - 2 * a.x);
    if (Math.abs(cross) <= Math.abs(dx) * (bottom - top) + Math.abs(dy) * (right - left)) return false;
  }
  return true;
}

export const floorRoute = makeRouter(room, p => clearFloor(p, p), clearFloor);

export function enterWorkshop() {
  const cat = new Walk({ route: floorRoute, clearLine: clearFloor });
  cat.position = { ...entrance };
  cat.facing = "north";
  return cat;
}

// Names are for screen readers. Only the small glints are drawn in the room.
export type Furnishing = {
  id: "drawer" | "telescope" | "photo" | "globe" | "journal" | "puzzle" | "vinyl" | "door" | "bed" | "jacket" | "glitter" | "milk";
  name: string;
  rect: [left: number, top: number, width: number, height: number];
  stop: Point;
  face: Direction;
};

export const bed: Furnishing = {
  id: "bed", name: "Senga", rect: [165, 159, 236, 104],
  stop: { x: 350, y: 391 }, face: "north"
};

export const glitterBox: Furnishing = {
  id: "glitter", name: personalize("Anis glitterboks"), rect: [886, 780, 128, 96],
  stop: { x: 897, y: 728 }, face: "south"
};

export const drawer: Furnishing = {
  id: "drawer", name: "Den hemmelige skuffen", rect: [963, 542, 118, 44],
  stop: { x: 958, y: 706 }, face: "north"
};

export const milkBowl: Furnishing = {
  id: "milk", name: "Melkeskålen", rect: [1077, 802, 90, 64],
  stop: { x: 1068, y: 845 }, face: "east"
};

export const furnishings: Furnishing[] = [
  bed, glitterBox,
  { id: "journal", name: personalize("Adis uferdige dagbok"), rect: [204, 605, 158, 98],
    stop: { x: 443, y: 710 }, face: "west" },
  { id: "telescope", name: "Teleskopet", rect: [619, 125, 175, 206],
    stop: { x: 708, y: 430 }, face: "north" },
  { id: "photo", name: "Bildet i vinduskarmen", rect: [848, 174, 140, 102],
    stop: { x: 914, y: 359 }, face: "north" },
  { id: "globe", name: "Snøkulen", rect: [1034, 259, 126, 168],
    stop: { x: 967, y: 412 }, face: "east" },
  drawer,
  { id: "puzzle", name: "Bildepuslespill", rect: [1104, 452, 165, 88],
    stop: { x: 1108, y: 688 }, face: "north" },
  { id: "vinyl", name: personalize("Adis platespiller"), rect: [1230, 590, 158, 140],
    stop: { x: 1139, y: 790 }, face: "east" },
  milkBowl,
  { id: "door", name: "Gå ut i snøen", rect: [615, 827, 186, 114],
    stop: { x: entrance.x, y: 861 }, face: "south" }
];

export const jacket: Furnishing = {
  id: "jacket", name: "Den rutete jakka", rect: [73, 178, 84, 95],
  stop: { x: 232, y: 390 }, face: "north"
};

export const withJacket = [...furnishings, jacket];

export function nearest(p: Point, items = furnishings) {
  let best: Furnishing | undefined;
  let range = 88;
  for (const item of items) {
    const d = distance(p, item.stop);
    if (d < range) {
      best = item;
      range = d;
    }
  }
  return best;
}

// Keep the whole ball on the boards, leaving the doormat and its tap target free.
export function yarnFits(x: number, y: number) {
  return x >= 82 && x <= 1150 && y >= 363 && y <= 800 &&
    !(y > 765 && x > 570 && x < 830) &&
    furniture.every(([left, top, right, bottom]) =>
      x < left - 28 || x > right + 28 || y < top - 30 || y > bottom + 30);
}
