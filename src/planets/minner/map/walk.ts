import { finalSteps, snowDepth, trailStep, walkingRoute } from "./forest/trail";
import { petAgain, type Petting } from "./petting";
import { clearLine, distance, places, start, type Direction, type Place, type Point } from "./world";

export const printSpacing = 23;

const arrows = {
  ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 }
};
export const directions: Record<string, Point> = {
  ...arrows, KeyW: arrows.ArrowUp, KeyA: arrows.ArrowLeft,
  KeyS: arrows.ArrowDown, KeyD: arrows.ArrowRight
};

export class Walk {
  constructor(private readonly floor?: { route: typeof walkingRoute; clearLine: typeof clearLine }) {}

  position = { ...start };
  facing: Direction = "south";
  moving = false;
  petting?: Petting;
  steps = 0;
  keys = new Set<string>();
  prints: (Point & { time: number; angle: number })[] = [];
  path: Point[] = [];
  private destination?: Place;
  private onArrival?: () => void;
  private lastPrint = 0;

  go(point: Point, destination?: Place, onArrival?: () => void) {
    this.keys.clear();
    this.path = (this.floor?.route ?? walkingRoute)(this.position, point);
    this.destination = destination;
    this.onArrival = onArrival;
    return this.path.length > 0;
  }

  pet(time: number) {
    const previous = this.petting;
    this.stop();
    this.facing = "south";
    this.petting = petAgain(previous, time);
  }

  stop() {
    this.keys.clear();
    this.path = [];
    this.moving = false;
    this.petting = undefined;
    this.destination = undefined;
    this.onArrival = undefined;
  }

  advance(dt: number, time: number) {
    while (this.prints.length && this.prints[0].time < time - 6) this.prints.shift();
    this.moving = false;
    let stride = (this.floor ? 320 : 248 - 158 * snowDepth(this.position)) * dt;
    if (this.keys.size) {
      this.path = [];
      this.destination = undefined;
      this.onArrival = undefined;
      let dx = 0, dy = 0;
      for (const key of this.keys) {
        dx += directions[key].x;
        dy += directions[key].y;
      }
      if (!this.floor && dy > 0) stride *= finalSteps(this.position.y);
      const scale = stride / (Math.hypot(dx, dy) || 1);
      const nextStep = !this.floor && trailStep(this.position, dx * scale, dy * scale);
      if (nextStep) {
        this.move(nextStep, time);
        return;
      }
      const { x, y } = this.position;
      const next = { x: x + dx * scale, y: y + dy * scale };
      // Slide along an obstacle instead of getting stuck on a diagonal step.
      for (const point of [next, { x: next.x, y }, { x, y: next.y }]) {
        if (distance(this.position, point) && (this.floor?.clearLine ?? clearLine)(this.position, point)) {
          this.move(point, time);
          break;
        }
      }
    } else if (this.path.length) {
      const next = this.path[0];
      const { x, y } = this.position;
      if (!this.floor && next.y > y) stride *= finalSteps(y);
      const length = distance(this.position, next);
      if (length <= stride) {
        this.move(next, time);
        this.path.shift();
        if (!this.path.length) {
          if (this.destination) this.facing = places[this.destination].face;
          const arrive = this.onArrival;
          this.onArrival = undefined;
          arrive?.();
        }
      } else {
        this.move({ x: x + (next.x - x) * stride / length, y: y + (next.y - y) * stride / length }, time);
      }
    }
  }

  private move(next: Point, time: number) {
    const dx = next.x - this.position.x;
    const dy = next.y - this.position.y;
    const length = Math.hypot(dx, dy);
    if (!length) return;
    this.petting = undefined;
    this.facing = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "east" : "west") : (dy > 0 ? "south" : "north");
    this.moving = true;
    this.steps += length * (this.floor ? 1 : 1 + .25 * snowDepth(next));
    if (!this.floor && this.steps >= this.lastPrint + printSpacing) {
      this.lastPrint += printSpacing;
      const side = (this.lastPrint / printSpacing) % 2 ? 8 : -8;
      this.prints.push({
        x: next.x - dy * side / length, y: next.y + dx * side / length,
        time, angle: Math.atan2(dy, dx)
      });
    }
    this.position = next;
  }
}
