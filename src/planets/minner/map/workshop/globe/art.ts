import type { Pen } from "../../../../../universe/travel/journey";
import { glow, random, smooth, mix, tau } from "../../../../../universe/travel/light";

const rnd = random(1987);

export function layer(w: number, h = w) {
  const e = document.createElement("canvas");
  e.width = w;
  e.height = h;
  const p = e.getContext("2d")!;
  p.imageSmoothingEnabled = false;
  return p;
}

export const len = 320, mid = 160, R = 155;
export const px = 127, py = 124, unit = .51;
export const rail = { x: 135, y: 154, w: 26, h: 15 };
export const particles = Array.from({ length: 96 }, () => ({ x: 2 * rnd() - 1, y: rnd(), r: rnd(), k: tau * rnd() }));
const jitter = Array.from({ length: 4096 }, () => rnd() - .5);
export const hash = (x: number, y: number) => jitter[(x & 63) + (y & 63) * 64];

export function noise(x: number, y: number) {
  const a = Math.floor(x), b = Math.floor(y), u = smooth(0, 1, x - a), v = smooth(0, 1, y - b);
  return mix(mix(hash(a, b), hash(a + 1, b), u), mix(hash(a, b + 1), hash(a + 1, b + 1), u), v);
}

export function line(p: Pen, path: string, color: string, width = 1) {
  p.lineWidth = width;
  p.strokeStyle = color;
  p.stroke(new Path2D(path));
}

export function rect(p: Pen, x: number, y: number, w: number, h: number, col: string) {
  p.fillStyle = col;
  p.fillRect(Math.round(x), Math.round(y), w, h);
}

export function oval(p: Pen, x: number, y: number, w: number, h: number, col: string | CanvasGradient) {
  p.fillStyle = col;
  p.beginPath();
  p.ellipse(x, y, w, h, 0, 0, tau);
  p.fill();
}

export function shape(p: Pen, path: string, col: string) {
  p.fillStyle = col;
  p.fill(new Path2D(path));
}

export function pine(p: Pen, x: number, y: number, h: number, spring: boolean, v: number) {
  // Three snow shelves on a dark, stepped fir silhouette.
  const colors = spring ? ["#0f4246", "#126343", "#279553", "#6dc549", "#c4eb5f"] : ["#092356", "#094d81", "#118bb1", "#65daed", "#f0ffff"];
  p.save();
  p.translate(Math.round(x), Math.round(y));
  p.scale(h / 26, h / 26);
  rect(p, -2, -6, 4, 6, spring ? "#66372b" : "#172149");
  for (const [w, tip, foot] of [[9, -17, -3], [7, -21, -9], [5, -26, -15]]) {
    for (let j = tip; j <= foot; j++) {
      const t = (j - tip) / (foot - tip);
      const b = Math.round(.5 + w * t ** 1.16);
      const snowy = foot - j;
      const tier = snowy < 2 ? 0 : snowy < 4 ? 1 : snowy < 6 ? 2 : 3;
      rect(p, -b, j, 2 * b + 1, 1, colors[0]);
      rect(p, -b + 1, j, Math.max(1, 2 * b - 1), 1, colors[Math.max(1, tier)]);
      if (tier > 0) rect(p, 1 - b, j, Math.max(1, b + 1), 1, colors[Math.min(4, tier + 1)]);
      if (tier > 0 && j % 4 !== 1) rect(p, 0, j, Math.max(1, b - 1), 1, colors[tier]);
    }
    rect(p, -w + 2, foot - 4, 3, 2, colors[3]);
    rect(p, 0, foot - 3, 2, 2, colors[2]);
    rect(p, -3, foot - 5, 4, 1, colors[4]);
  }
  if (spring && v > .62) rect(p, -3, -11, 2, 2, "#fdcd52");
  p.restore();
}

export function chalet(p: Pen, x: number, y: number, h: number, spring: boolean, flip: boolean, tone: boolean) {
  p.save();
  p.translate(x, y);
  p.scale((flip ? -1 : 1) * h / 22, h / 22);
  const wood = spring ? "#ad4622" : "#2e2a4a", edge = spring ? "#54253a" : "#0a1c45", windowLight = spring ? "#ffeb7e" : "#14335a";
  const roof = spring ? ["#842634", "#da4932", "#ff9850"] : ["#265aa5", "#93ccff", "#e6fcff"];
  if (tone && spring) {
    roof[0] = "#123661";
    roof[1] = "#397eae";
    roof[2] = "#81d5ed";
  }
  rect(p, -11, -11, 23, 11, edge);
  rect(p, -9, -12, 13, 10, wood);
  rect(p, 5, -10, 6, 8, spring ? "#7d2a21" : "#272346");
  rect(p, -12, -2, 24, 2, edge);
  shape(p, "M-13 -10 L-4 -21 H6 L14 -10 H1 L-4 -17 L-9 -9 Z", edge);
  shape(p, "M-12 -10 L-4 -20 H6 L13 -10 H1 L-4 -16 L-10 -9 Z", roof[0]);
  shape(p, "M-3 -20 H6 L12 -12 H3 Z", roof[1]);
  rect(p, -4, -21, 11, 2, roof[2]);
  rect(p, 4, -23, 3, 5, edge);
  rect(p, 4, -23, 3, 1, roof[2]);
  for (let i = 0; i < 5; i++) rect(p, -6 - i * 1.5, -20 + i * 2, 3, 3, roof[2]);
  rect(p, -7, -8, 3, 4, windowLight);
  rect(p, -2, -8, 3, 4, windowLight);
  rect(p, 6, -8, 3, 4, windowLight);
  rect(p, -5, -13, 2, 2, windowLight);
  if (spring) {
    glow(p, -3, -6, 13, "#ff9d25", .65);
    rect(p, -6, -8, 1, 3, "#fffeb4");
  }
  p.restore();
}

export function mountain(p: Pen, x: number, y: number, h: number, w: number, season: boolean) {
  p.save();
  p.translate(x, y);
  p.scale(w / 54, h / 44);
  const dark = season ? "#345370" : "#173773";
  const shadow = season ? "#618396" : "#3274c9";
  const lit = season ? "#a4b2b2" : "#7dc6fe";
  shape(p, "M-30 0L-21 -10L-17 -18L-13 -20L-3 -41L1 -44L5 -37L10 -31L15 -21L19 -19L24 -9L32 1Z", dark);
  shape(p, "M-29 0L-17 -16L-12 -19L-2 -40L1 -42L-3 -22L-9 -16L-14 -4L-17 -9Z", lit);
  shape(p, "M1 -42L6 -32L12 -23L9 -24L17 -9L10 -14L6 -20L5 -14L0 -23L-5 -11L-12 -5L-3 -24Z", shadow);
  shape(p, "M-14 -18L-3 -41L1 -44L5 -37L11 -28L8 -30L4 -28L1 -34L-3 -26L-5 -28L-8 -21L-8 -25Z", season ? "#ccecff" : "#c9f6ff");
  shape(p, "M-7 -31L-2 -42L1 -44L-1 -34L-3 -35Z", "#faffff");
  p.restore();
}

export function ember(p: Pen, x: number, y: number, size: number, power: number) {
  if (power <= 0) return;
  p.save();
  p.globalAlpha = Math.min(power, 1);
  glow(p, x, y, size * 2.1, "#ff8122", .88);
  glow(p, x, y, size * .86, "#ffaf2d");
  const w = size * .13;
  p.fillStyle = "#fff7bd";
  p.fillRect(x - w * .55, y - 2 * w, w, 4 * w);
  p.fillRect(x - w * 1.5, y - w * .5, w * 3, w);
  p.restore();
}
