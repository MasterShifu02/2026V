import { drawStars, skyColor, updateStars } from "../../shared/starfield/useStarfieldAnimation";
import type { Frame, Point } from "./journey";
import { dot, line, random, smooth, tau } from "./light";

const rng = random(3712);
const nearby = Array.from({ length: 238 }, () => {
  const angle = rng() * tau;
  const distance = 0.065 + 0.64 * rng();
  return { x: Math.cos(angle) * distance, y: Math.sin(angle) * distance, depth: rng(), light: rng() };
});

// The ticket hands us the actual positions and brightnesses in the universe.
// Only the foreground rushes past. Distant constellations barely drift.
export function nightSky(frame: Frame, focus: Point, distance: number, speed: number, visibility = 1) {
  const { c, w, h, sky, elapsed } = frame;
  c.save();
  c.fillStyle = skyColor;
  c.fillRect(0, 0, w, h);
  if (sky) {
    if (elapsed > 1.04) updateStars(sky.stars);
    c.save();
    c.globalAlpha *= visibility * (1 - speed * 0.16);
    const scale = 1 + 0.025 * distance;
    c.translate((1 - scale) * focus.x, (1 - scale) * focus.y);
    c.scale((scale * w) / sky.width, (scale * h) / sky.height);
    drawStars(c, sky.stars);
    c.restore();
  }
  if (speed > 0 && visibility > 0) {
    const opacity = c.globalAlpha * visibility;
    const size = Math.max(w, h);
    for (const s of nearby) {
      const z = 1 - ((s.depth + distance * 0.43) % 1);
      const k = (size * 0.63) / (z + 0.12);
      const x = focus.x + s.x * k,
        y = focus.y + s.y * k;
      if (x < -0.2 * w || x > w * 1.2 || y < -0.2 * h || y > h * 1.2) continue;
      const r = 0.35 + s.light * 0.85;
      const trail = (k * speed * 0.087) / (z + 0.23);
      c.globalAlpha = opacity * speed * smooth(1, 0.55, z) * (0.28 + 0.6 * s.light);
      line(c, { x, y }, { x: x - s.x * trail, y: y - s.y * trail }, "#e2e8f5a3", r);
      dot(c, x, y, r, "#fffdf7");
    }
  }
  c.restore();
}
