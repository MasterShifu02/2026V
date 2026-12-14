import { mix, smooth } from "../../../../universe/travel/light";
import { drawButterfly, drawFawn } from "./fawn";
import { lakeGust, slideDuration } from "./iceStory";
import { spindrift } from "./lakeDrift";
import { sheet } from "./woodland";

type Pen = CanvasRenderingContext2D;

// The fawn almost comes to rest near the middle, then pushes off again.
function crossing(t: number, w: number) {
  const middle = w / 2;
  if (t < 3) return mix(-32, middle - 5, 1 - (1 - t / 3) ** 2);
  if (t < 4) return middle - 5 + (t - 3) * 10;
  // Build speed into the turn, then coast instead of accelerating offscreen.
  const p = (t - 4) / (slideDuration - 4);
  return mix(middle + 5, w + 32, p * p * (2 - p));
}

function powder(c: Pen, x: number, y: number, t: number) {
  const spray = 1 - smooth(1.45, 2.5, t) + smooth(3.98, 4.38, t);
  c.fillStyle = "#d6f4ff";
  for (let i = 0; i < 18; i++) {
    const age = (t * (2 + i % 3) + i * .618) % 1;
    c.globalAlpha = .62 * (1 - age) * spray;
    const h = (2 + (i * 7) % 9) * 4 * age * (1 - age);
    c.fillRect(Math.round(x - 18 - (8 + i) * age), Math.round(y - h + i % 4), 1 + i % 2, 1);
  }
  c.globalAlpha = 1;
}

// Thin streams of loose snow run at slightly different speeds. The
// leading wisp reaches the tail first, the others catch up in the spin.
function sweep(c: Pen, wisp: HTMLCanvasElement, t: number, strength: number) {
  const w = c.canvas.width;
  c.save();
  c.globalCompositeOperation = "screen";
  for (let i = 0; i < 3; i++) {
    const age = t - 4 - i * .22;
    const x = w / 2 + age * (w * .44 + 44 + i * 9);
    const y = 247 + 9 * i + 2 * Math.sin(4 * age + i);
    const span = Math.round(112 + .38 * w - 13 * i);
    c.globalAlpha = strength * (.95 - .09 * i);
    c.drawImage(wisp, Math.round(x - span / 2), Math.round(y) - 15, span, 30);
    c.drawImage(wisp, Math.round(x - span * .63), Math.round(y) - 7, span, 18);
    c.fillStyle = "#e0f6ff";
    for (let j = 0; j < 23; j++) {
      const phase = j * 17 + i * 5;
      const dx = Math.sin(phase) * (.36 * span + age * 32);
      const dy = 6 * Math.cos(phase) + 2 * Math.sin(phase + age * 5);
      c.globalAlpha = strength * (.5 - .45 * Math.abs(dx) / span);
      c.fillRect(Math.round(x + dx), Math.round(y + dy), 1 + j % 7, 1);
    }
  }
  c.restore();
}

export function lakeVisitor() {
  let sprite: Pen | undefined;
  let wisp: HTMLCanvasElement | undefined;
  return (c: Pen, t: number) => {
    const w = c.canvas.width;
    if (t >= slideDuration) return;
    const x = Math.round(crossing(t, w));
    const y = Math.round(256 + 5 * Math.sin(Math.PI * t / slideDuration));
    const layer = sprite ??= sheet(64, 52);
    layer.clearRect(0, 0, 64, 52);
    layer.save();
    layer.translate(32, 50);
    const tail = drawFawn(layer, t);
    layer.restore();

    // Break the upside-down reflection into narrow bands like the sky.
    c.save();
    c.imageSmoothingEnabled = false;
    const gust = lakeGust(t);
    if (gust) sweep(c, wisp ??= spindrift(123), t, gust);
    for (let i = 0; i < 20; i++) {
      c.globalAlpha = .28 * (1 - i / 20);
      const dx = Math.round(Math.sin(i * 4 + x * .08));
      c.drawImage(layer.canvas, 0, 49 - 2 * i, 64, 2, x - 32 + dx, y + i + 1, 64, 1);
    }
    c.globalAlpha = 1;
    c.fillStyle = "#0815326b";
    c.fillRect(x - 14, y - 1, 28, 2);
    c.fillRect(x - 9, y - 2, 18, 1);
    powder(c, x, y, t);
    c.drawImage(layer.canvas, x - 32, y - 50);
    drawButterfly(c, t, x + tail.x, y + tail.y);
    c.restore();
  };
}
