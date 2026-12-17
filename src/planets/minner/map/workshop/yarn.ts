import type { Walk } from "../walk";
import { distance, type Point } from "../world";
import { clearFloor, yarnFits } from "./floor";

// The loose end starts in the same loop as the original workshop artwork.
// Each link can pull its neighbour, but never pushes it along the floor.
function strand() {
  const knots = [[533,550],[556,550],[577,562],[593,562],[608,557],[632,556],
    [663,560],[690,559],[710,552],[722,537],[723,526],[714,518],[698,514],
    [677,514],[663,521],[660,531],[672,539],[700,544],[736,550],[772,549],[800,539]];
  const points: Point[] = [];
  for (let i = 1; i < knots.length; i++) {
    const [x,y] = knots[i-1], [u,v] = knots[i];
    const count = Math.ceil(Math.hypot(u-x,v-y) / 7);
    for (let n = 0; n < count; n++) points.push({ x: x + (u-x)*n/count, y: y + (v-y)*n/count });
  }
  points.push({ x: 800, y: 539 });
  return points;
}

export class Yarn {
  position = { x: 533, y: 541 };
  angle = 0;
  private vx = 0;
  private vy = 0;
  private thread = strand();
  private phase: "rest" | "approach" | "swat" | "watch" | "chase" | "hug" = "rest";
  private elapsed = 0;
  private idle = 0;
  private wait = 15 + Math.random() * 15;
  private hits = 0;
  private lastHit = -Infinity;
  private side = 1;

  get active() { return this.phase !== "rest" || !!(this.vx || this.vy); }
  get playing() { return this.phase !== "rest"; }
  get hugging() { return this.phase === "hug"; }
  get swat() {
    if (this.phase === "swat" || (this.phase === "watch" && this.elapsed < .56)) return this.elapsed;
  }
  near(cat: Walk) { return distance(cat.position, this.position) < 105; }

  cancel() {
    this.phase = "rest";
    this.idle = 0;
  }

  play(cat: Walk) {
    if (this.vx || this.vy || this.phase === "swat" || this.phase === "approach") return;
    this.approach(cat, false);
  }

  private approach(cat: Walk, chase: boolean) {
    const { x, y } = this.position;
    let preferred = cat.position.x < x ? 1 : -1;
    // Walk around a ball near the wall so the next swat goes back into the room.
    if (!chase && !yarnFits(x + preferred * 110, y)) preferred *= -1;
    for (const side of [preferred, -preferred]) {
      const stop = { x: x - side * 62, y: y + 17 };
      if (!clearFloor(this.position, stop)) continue;
      cat.stop();
      if (cat.go(stop, undefined, () => {
        cat.stop();
        cat.facing = side > 0 ? "east" : "west";
        this.elapsed = 0;
        this.phase = !chase ? "swat" : this.hits % 3 === 0 ? "hug" : "rest";
      })) {
        this.side = side;
        this.phase = chase ? "chase" : "approach";
        return;
      }
    }
    this.cancel();
  }

  advance(cat: Walk, dt: number, now: number, reduced: boolean, onHit: () => void) {
    if (this.hugging) {
      if (!this.elapsed) cat.petting = { last: now, strokes: 3, rollStart: now };
      if (this.elapsed >= 3.2 || reduced) this.cancel();
    }
    this.elapsed += dt;
    if (this.phase === "swat" && this.elapsed >= (reduced ? .08 : .36)) {
      this.hits = now - this.lastHit < 12 ? this.hits + 1 : 1;
      this.lastHit = now;
      this.vx = this.side * (reduced ? 220 : 460);
      this.vy = (Math.random() - .5) * 270;
      this.phase = "watch";
      onHit();
    }
    // A short rebound can come straight back into Freia's paws.
    const rebound = this.phase === "watch" && this.vx * this.side < 0;
    if ((this.phase === "rest" && cat.moving) || rebound) {
      const dx = this.position.x - cat.position.x, dy = this.position.y + 14 - cat.position.y;
      const gap = Math.hypot(dx, dy);
      if (gap > 0 && gap < 51) {
        const speed = rebound ? Math.hypot(this.vx, this.vy) * .45 : 275;
        this.vx = dx / gap * speed;
        this.vy = dy / gap * speed;
      }
    }
    if (this.vx || this.vy) this.roll(dt, reduced);
    if (this.phase === "watch" && !this.vx && !this.vy) {
      this.cancel();
      if (!reduced && (this.hits % 3 === 0 || Math.random() < .36)) this.approach(cat, true);
    }
    if (this.active || reduced || cat.moving || cat.keys.size || cat.path.length ||
        now - (cat.petting?.last ?? -Infinity) < 3.3 || distance(cat.position, this.position) > 175) {
      this.idle = 0;
    } else if ((this.idle += dt) >= this.wait) {
      this.idle = 0;
      this.wait = 15 + Math.random() * 15;
      this.play(cat);
    }
  }

  private roll(dt: number, reduced: boolean) {
    const ball = this.position;
    const steps = Math.ceil(dt * 120);
    for (let i = 0; i < steps; i++) {
      const dx = this.vx * dt / steps, dy = this.vy * dt / steps;
      if (yarnFits(ball.x + dx, ball.y)) ball.x += dx;
      else this.vx *= -.52;
      if (yarnFits(ball.x, ball.y + dy)) ball.y += dy;
      else this.vy *= -.52;
      const speed = Math.hypot(this.vx, this.vy);
      if (!reduced) this.angle += Math.sign(this.vx || this.vy) * speed * dt / steps / 24;
      const friction = Math.max(0, 1 - 520 * dt / steps / speed);
      this.vx *= friction;
      this.vy *= friction;
      if (!friction) break;
    }
    this.thread[0] = { x: ball.x, y: ball.y + 9 };
    for (let i = 1; i < this.thread.length; i++) {
      const prev = this.thread[i-1], p = this.thread[i];
      const length = distance(prev, p);
      if (length <= 7) break;
      p.x = prev.x + (p.x - prev.x) * 7 / length;
      p.y = prev.y + (p.y - prev.y) * 7 / length;
    }
  }

  // Lift the ball to her paws as she rolls over, then put it back where she caught it.
  visiblePosition(cat: Walk) {
    if (!this.hugging) return this.position;
    const lift = Math.max(0, Math.min(1, this.elapsed / .55, (3.2 - this.elapsed) / .55));
    return {
      x: this.position.x + (cat.position.x + 4 * this.side - this.position.x) * lift,
      y: this.position.y - (32 + 3 * Math.sin(this.elapsed * 9)) * lift
    };
  }

  draw(c: CanvasRenderingContext2D, ball: Point) {
    c.save();
    c.lineCap = c.lineJoin = "round";
    c.beginPath();
    c.moveTo(ball.x, ball.y + 9);
    for (const p of this.thread) c.lineTo(Math.round(p.x), Math.round(p.y));
    for (const [width, color] of [[5,"#4a0a19"], [3,"#dc201a"], [1,"#ff8451"]] as const) {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.stroke();
      c.translate(0,-.65);
    }
    c.restore();
  }
}
