import { random, smooth, tau } from "../../../universe/travel/light";
import { glow } from "./weather";
import { track } from "./world";
import { trainAngle } from "./train";

const seed = random(1896);
const sparks = Array.from({ length: 145 }, () => ({
  angle: seed() * tau,
  drift: seed(),
  size: seed() * 1.6 + 0.8
}));
const start = trainAngle(0);

export function railLight(c: CanvasRenderingContext2D, angle: number, time: number, dawn: number) {
  if (angle <= start || dawn > 2.6) return;
  const { x, y, rx, ry } = track;
  c.save();
  c.translate(x, y);
  c.globalCompositeOperation = "lighter";
  const strength = smooth(2.6, 0.55, dawn);
  const pulse = smooth(0, 0.6, dawn);
  c.beginPath();
  c.ellipse(0, 0, rx, ry, 0, start, angle);
  c.lineCap = "round";
  for (const [width, opacity] of [
    [24, 0.06],
    [11, 0.12],
    [4, 0.35],
    [1.6, 0.7]
  ]) {
    c.globalAlpha = strength * opacity;
    c.lineWidth = width * (1 + pulse * 0.5);
    c.strokeStyle = "#ffad40";
    c.stroke();
  }
  for (const spark of sparks) {
    if (spark.angle > angle - start) continue;
    const t = (spark.drift + time * 0.47) % 1;
    const a = start + spark.angle;
    const sx = (rx + 10 * Math.sin(17 * a)) * Math.cos(a);
    const sy = ry * Math.sin(a) - (t * t * 20 + pulse * 8);
    c.globalAlpha = strength * Math.sin(t * Math.PI);
    c.fillStyle = "#ffeab4";
    c.fillRect(sx, sy, spark.size, spark.size);
  }
  if (dawn > 0) {
    c.globalAlpha = strength * pulse * 0.6;
    glow(c, 3, -19, 125, "#edaa43");
  }
  c.restore();
}
