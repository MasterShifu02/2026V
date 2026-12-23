import { glow, smooth } from "../../../../../universe/travel/light";
import type { Point } from "../../../../../universe/travel/journey";

export const focus = (center: Point, anchor: Point) =>
  smooth(175, 85, Math.hypot(center.x - anchor.x, center.y - anchor.y));

export function star(c: CanvasRenderingContext2D, x: number, y: number, r: number, time: number, color: string) {
  const pulse = .5 + .5 * Math.sin(time * 2.4 + x * .17 + y);
  const size = Math.round(r * (.8 + .32 * pulse));
  glow(c, x, y, r * 3.6, color, .38 + .33 * pulse);
  c.fillStyle = color;
  c.fillRect(x - size, y, size * 2 + 1, 1);
  c.fillRect(x, y - size, 1, 2 * size + 1);
  c.fillStyle = "#fffdf3";
  if (r >= 4) c.fillRect(x - 1, y - 1, 3, 3);
  c.fillRect(x, y, 1, 1);
}
