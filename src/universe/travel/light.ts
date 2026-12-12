import type { Pen, Point } from "./journey";

export const tau = 2 * Math.PI;
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
export const ramp = (from: number, to: number, t: number) => Math.max(0, Math.min(1, (t - from) / (to - from)));
export function smooth(from: number, to: number, t: number) {
  const p = ramp(from, to, t);
  return p * p * (3 - 2 * p);
}

// Reproducible particles. Each path must survive a resize or a missed frame.
export function random(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function dot(c: Pen, x: number, y: number, radius: number, color: string) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, radius, 0, tau);
  c.fill();
}

export function glow(c: Pen, x: number, y: number, radius: number, color: string, power = 1) {
  if (radius < 0.1 || power <= 0) return;
  const gradient = c.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(0.26, color + "79");
  gradient.addColorStop(1, color + "00");
  c.save();
  c.globalAlpha *= power;
  c.fillStyle = gradient;
  c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  c.restore();
}

export function star(c: Pen, x: number, y: number, r: number, color: string) {
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const d = i % 2 ? r * 0.19 : r;
    c.lineTo(x + d * Math.cos((i * tau) / 8) * 0.8, y + d * Math.sin((i * tau) / 8));
  }
  c.closePath();
  c.fillStyle = color;
  c.fill();
}

export function line(c: Pen, a: Point, b: Point, color: string | CanvasGradient, width: number) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  c.moveTo(a.x, a.y);
  c.lineTo(b.x, b.y);
  c.stroke();
}
