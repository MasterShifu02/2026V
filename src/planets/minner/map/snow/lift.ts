import { glow, mix, smooth, star, tau } from "../../../../universe/travel/light";
import type { Point } from "../world";

type Pen = CanvasRenderingContext2D;

// Both paws charge before the snow leaves the ground. The last sparks
// follow the ball into the seam while the helpers lower their paws.
export const liftDuration = 2.05;

function sparkle(c: Pen, x: number, y: number, r: number, gold: boolean) {
  if (r < .5) return;
  if (r > 3) glow(c, x, y, r * 3.2, gold ? "#ffdf64" : "#64fffb", .9);
  star(c, x, y, r, gold ? "#e8a338" : "#409eda");
  star(c, x, y, r * .7, gold ? "#ffffd9" : "#edffff");
}

// Moving flecks along a curved path, recalculated from the actual paws
// and the underside of the ball, including during the rabbit's hop.
function stream(c: Pen, from: Point, ball: Point, radius: number, t: number, side: number) {
  const gold = side < 0;
  const endX = ball.x + side * radius * .52;
  const endY = ball.y + radius * .84;
  const reach = smooth(.04, .29, t);
  const strength = smooth(0, .1, t) * smooth(.86, .67, t);
  if (!strength) return;
  c.save();
  c.globalAlpha = strength;
  sparkle(c, from.x, from.y, 8 + Math.sin(t * 36), gold);
  for (let i = 0; i < 44; i++) {
    const p = (i / 44 + t * 3.3) % 1;
    if (p > reach) continue;
    const bend = Math.sin(p * Math.PI);
    const phase = p * 11 - t * 19;
    const width = 2 + 6 * bend;
    const x = mix(from.x, endX, p) + side * bend * (22 + 6 * Math.cos(phase)) + Math.cos(i * 4) * width;
    const y = mix(from.y, endY, p) - bend * (19 + 6 * Math.sin(phase)) + Math.sin(i * 7) * width;
    const shimmer = .5 + .5 * Math.cos(i * 3 + t * 25);
    if (i % 6 === 0) sparkle(c, x, y, 3 + 4 * shimmer, gold);
    else {
      const size = 1 + Math.round(2 * shimmer);
      c.fillStyle = i % 2 ? "#ffffff" : gold ? "#ffcb47" : "#47dce9";
      c.fillRect(Math.round(x), Math.round(y), size, size);
    }
  }
  c.restore();
}

export function liftMagic(c: Pen, cat: Point, bunny: Point, ball: Point, radius: number, t: number) {
  stream(c, cat, ball, radius, t, -1);
  stream(c, bunny, ball, radius, t, 1);
  const light = smooth(.09, .32, t) * smooth(1, .8, t);
  if (!light) return;
  glow(c, ball.x, ball.y, radius * 1.9, "#fff4a4", light);
  const burst = smooth(.78, 1, t);
  for (let i = 0; i < 18; i++) {
    const a = i * tau / 18 + t * 4;
    const d = radius + 9 + 5 * Math.sin(i * 7 + t * 16) + burst * 23;
    const size = i % 3 ? 3 : 7 + Math.sin(i + t * 22) * 2;
    sparkle(c, ball.x + d * Math.cos(a), ball.y + d * Math.sin(a), size * light, i % 2 === 0);
  }
}
