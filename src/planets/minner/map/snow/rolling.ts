import { mix, smooth } from "../../../../universe/travel/light";
import { Walk } from "../walk";
import { distance, type Point } from "../world";
import { layers } from "./stack";

export type Field = { w: number; h: number };
export function site({ w, h }: Field) {
  return { x: w / 2, y: Math.max(278, h * .41) };
}
export function layout(w: number, h: number): Field {
  const scale = Math.min(w / 500, h / 540);
  return { w: w / scale, h: h / scale };
}

const distances = [1100, 700, 850];
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
export const between = (a: Point, b: Point, t: number) => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) });

export function stackTarget(field: Field, stage: number) {
  const at = site(field);
  return { x: at.x, y: at.y - layers[stage].height };
}

export class Rolling {
  cat = new Walk();
  ball: Point;
  private goal?: Point;
  private returning = false;
  private liftFrom?: Point;
  private speed = 0;
  private beat = 0;
  effort = 0;
  spin = 0;
  marks: (Point & { radius: number; paw: Point })[] = [];
  private pushed = 0;
  private trail = 0;
  private angle = 0;

  constructor(public field: Field, public stage: number, public progress: number) {
    this.ball = { x: field.w / 2, y: field.h * .69 };
    this.cat.position = { x: this.ball.x - this.radius - 43, y: this.ball.y };
    this.cat.facing = "east";
  }

  get weight() { return (this.radius / layers[0].radius) ** 3; }
  get heading() { return { x: Math.cos(this.angle), y: Math.sin(this.angle) }; }
  get radius() { return mix(16, layers[this.stage].radius, Math.sqrt(this.progress / 100)); }
  get full() { return this.progress >= 100; }
  get center() { return { x: this.ball.x, y: this.ball.y - this.radius * .88 }; }
  get gathering() { return this.returning; }

  // Closest point on the stack's vertical axis. A continuous obstacle keeps
  // Freia out of the seam between the two spheres as she changes sides.
  private axis(point: Point) {
    const at = site(this.field);
    return { x: at.x, y: clamp(point.y, at.y - layers[this.stage - 1].height, at.y - layers[0].height) };
  }

  private clear(point: Point, radius: number) {
    if (!this.stage) return point;
    const axis = this.axis(point);
    const d = distance(point, axis);
    const gap = layers[0].radius + radius + 5;
    if (d >= gap) return point;
    return d ? between(axis, point, gap / d) : { x: axis.x, y: axis.y + gap };
  }

  private moveCat(foot: Point) {
    const cat = this.cat;
    const centre = this.clear({ x: foot.x, y: foot.y - 38 }, 48);
    const next = { x: centre.x, y: centre.y + 38 };
    const stride = distance(next, cat.position);
    cat.moving = stride > .1;
    cat.steps += stride * (1 + .22 * this.weight);
    cat.position = next;
  }

  gather(t: number) {
    const at = site(this.field);
    const start = this.liftFrom ??= this.cat.position;
    const p = smooth(0, this.stage ? .45 : .76, t);
    const foot = between(start, { x: at.x - 108, y: at.y + 15 }, p);
    // Go around the front of the pile when approaching from the far side.
    if (this.stage && start.x > at.x) {
      const bottom = stackTarget(this.field, 0);
      const angle = Math.atan2(start.y - 38 - bottom.y, start.x - bottom.x);
      const a = mix(angle, Math.atan2(30, -108), p);
      const r = mix(Math.hypot(start.x - bottom.x, start.y - 38 - bottom.y), Math.hypot(108, 30), p);
      foot.x = bottom.x + r * Math.cos(a);
      foot.y = bottom.y + 38 + r * Math.sin(a);
    }
    // Make room for a lift on Freia's side, then step back in to watch it land.
    if (this.stage && this.ball.x < at.x) {
      const stepBack = 88 * smooth(0, .33, t) * smooth(.92, .55, t);
      foot.x = Math.max(at.x - 196, foot.x - stepBack);
    }
    this.cat.facing = t < .2 && foot.x < this.cat.position.x ? "west" : "east";
    this.moveCat(foot);
  }

  // Circle the lower ball, rise clear of the top, then settle into the seam.
  lift(t: number) {
    const target = stackTarget(this.field, this.stage);
    const from = this.center;
    if (!this.stage) return between(from, target, smooth(.1, .92, t));
    const bottom = stackTarget(this.field, 0);
    const dx = from.x - bottom.x;
    const dy = Math.max(0, from.y - bottom.y);
    const side = dx < 0 ? -1 : 1;
    const arc = smooth(.04, .42, t);
    const angle = Math.atan2(dy, Math.abs(dx)) * (1 - arc);
    const r = mix(Math.hypot(dx, dy), layers[0].radius + this.radius + 17, arc);
    const x = target.x + side * r * Math.cos(angle);
    const y = Math.min(from.y, bottom.y) + r * Math.sin(angle);
    return {
      x: mix(x, target.x, smooth(.61, .94, t)),
      y: mix(y, target.y - 17, smooth(.34, .81, t)) + 17 * smooth(.81, 1, t)
    };
  }

  resize(next: Field) {
    if (next.w === this.field.w && next.h === this.field.h) return;
    this.release();
    const { w, h } = this.field;
    this.field = next;
    const centre = this.clear({
      x: clamp(this.ball.x * next.w / w, 105, next.w - 105),
      y: clamp(this.ball.y * next.h / h, 140, next.h - 90) - this.radius * .88
    }, this.radius);
    this.ball = { x: centre.x, y: centre.y + this.radius * .88 };
    this.moveCat({ x: this.cat.position.x * next.w / w, y: this.cat.position.y * next.h / h });
    this.liftFrom = undefined;
    this.marks = [];
  }

  dragTo(centre: Point) {
    if (!this.returning) this.goal = centre;
  }

  release() {
    this.goal = undefined;
    this.speed = 0;
    this.effort = 0;
    this.cat.moving = false;
  }

  // Only a completed ball can make the short assisted trip to the stack.
  stack() {
    if (this.full) this.returning = true;
  }

  advance(dt: number) {
    this.cat.moving = false;
    const centre = this.center;
    const aim = this.returning ? stackTarget(this.field, 0) : this.goal;
    if (!aim) return;
    const { w, h } = this.field;
    const weight = this.weight;
    const target = {
      x: clamp(aim.x, 105, w - 105),
      y: clamp(aim.y, 140 - this.radius * .88, h - 90 - this.radius * .88)
    };
    const d = distance(centre, target);
    if (this.returning && (d < 4 || (this.stage && distance(centre, this.axis(centre)) <= layers[0].radius + this.radius + 9))) return "stack";
    if (d < 1) {
      this.speed = this.effort = 0;
      return;
    }
    const dx = (target.x - centre.x) / d;
    const dy = (target.y - centre.y) / d;
    const turn = Math.atan2(dy, dx) - this.angle;
    const delta = Math.atan2(Math.sin(turn), Math.cos(turn));
    const turnRate = mix(14, 8, weight);
    this.angle += clamp(delta, -turnRate * dt, turnRate * dt);
    const grip = smooth(1.4, .35, Math.abs(delta));
    this.beat += dt * mix(3.65, 1.85, weight) * grip;
    const push = Math.sin(this.beat * Math.PI * 2);
    const pace = mix(265, 103, Math.sqrt(weight)) * (1 + .3 * weight * push);
    const drive = pace * grip;
    const response = drive < this.speed ? 13 : mix(14, 5, weight);
    this.speed = mix(this.speed, drive, 1 - Math.exp(-response * dt));
    const step = Math.min(d, this.speed * dt * grip);
    this.effort = grip * (.13 + weight * (.65 + .22 * push));
    const next = this.clear({ x: centre.x + dx * step, y: centre.y + dy * step }, this.radius);
    // No snow for holding still or pushing against an obstacle. Growth itself
    // must never count as travel, even at a wall.
    const travel = Math.min(step, distance(centre, next));
    const wasFull = this.full;
    this.progress = Math.min(100, this.progress + travel * 100 / distances[this.stage]);
    const safe = this.clear(next, this.radius);
    this.ball = { x: safe.x, y: safe.y + this.radius * .88 };
    this.spin += (Math.abs(dx) > Math.abs(dy) ? dx : dy) * travel / this.radius;
    const { x: ax, y: ay } = this.heading;
    this.cat.facing = Math.abs(ax) > Math.abs(ay) ? ax > 0 ? "east" : "west" : ay > 0 ? "south" : "north";
    this.moveCat({ x: this.ball.x - ax * (this.radius + 41 + 2 * weight), y: this.ball.y + 4 - ay * (this.radius + 20) });
    this.trail += travel;
    this.pushed += travel;
    if (this.trail >= 10) {
      this.trail %= 10;
      const side = this.marks.length % 4 < 2 ? 7 : -7;
      this.marks.push({ ...this.ball, radius: this.radius, paw: { x: this.cat.position.x - side * ay, y: this.cat.position.y + side * ax } });
      if (this.marks.length > 200) this.marks.splice(0, 4);
    }
    if (!wasFull && this.full) return "ready";
    if (this.pushed >= mix(90, 43, weight)) {
      this.pushed = 0;
      return "push";
    }
  }
}
