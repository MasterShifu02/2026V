import { mix, smooth } from "../../../../universe/travel/light";
import { route } from "../path";
import { start, type Point } from "../world";

// The last few pixels of the clearing belong to both paths.
export const gate = { x: 682, y: 1080 };
export const lake = gate.y + 1900;
export const trailWidth = 84;

export function trailX(y: number) {
  const t = Math.max(0, y - gate.y);
  const bend = 93 * Math.sin(t * .0043) + 43 * Math.sin(t * .0081);
  return gate.x + bend * smooth(0, 420, t) * smooth(lake, lake - 420, y);
}

function offset(p: Point) {
  return Math.max(-trailWidth, Math.min(trailWidth, p.x - trailX(p.y)));
}

export function inForest(p: Point) {
  return p.y > gate.y && Math.abs(p.x - trailX(p.y)) <= trailWidth + 3;
}

// Slow the last few steps in the open snow. Keep the return journey brisk.
export function finalSteps(y: number) {
  return 1 - .57 * smooth(lake - 148, lake, y);
}

export function snowDepth(p: Point) {
  const verge = smooth(36, trailWidth, Math.abs(offset(p)));
  return smooth(gate.y, gate.y + 270, p.y) * (.73 + .27 * verge);
}

// Follow the bend while holding Down. Left and right still control the
// distance to either snowbank, even when the path curves away from us.
export function trailStep(from: Point, dx: number, dy: number) {
  if (!inForest(from) && !(dy > 0 && from.y + dy > gate.y && Math.abs(from.x + dx - gate.x) < 72)) return;
  const y = Math.max(gate.y, Math.min(lake, from.y + dy));
  const x = trailX(y) + Math.max(-trailWidth, Math.min(trailWidth, offset(from) + dx));
  return { x, y };
}

function bends(from: Point, to: Point) {
  const count = Math.max(1, Math.ceil(Math.abs(to.y - from.y) / 45));
  return Array.from({ length: count }, (_, index) => {
    const p = (index + 1) / count;
    if (p === 1) return { ...to };
    const y = mix(from.y, to.y, p);
    return { x: trailX(y) + mix(offset(from), offset(to), p), y };
  });
}

// The existing pathfinder only searches the clearing. Route through the
// mouth of the trail in either direction without growing its search grid.
export function walkingRoute(from: Point, to: Point) {
  if (inForest(to)) {
    if (inForest(from)) return bends(from, to);
    const approach = route(from, gate);
    return approach.length ? [...approach, ...bends(gate, to)] : [];
  }
  if (!inForest(from)) return route(from, to);
  const rest = route(gate, to);
  return rest.length ? [...bends(from, gate), ...rest] : [];
}

// A tap at the foot of either scene follows the path to the lake.
export function clearingTarget(point: Point) {
  return point.y > gate.y - 22 && Math.abs(point.x - gate.x) < 95
    ? { x: gate.x, y: lake } : point;
}

export function trailTarget(point: Point, scroll: number, atLake: boolean) {
  const y = scroll + point.y;
  if (atLake || point.y < 160 || y <= gate.y + 6) return start;
  if (point.y > 960 || y >= lake) return { x: gate.x, y: lake };
  return { x: trailX(y) + offset({ x: point.x, y }), y };
}
