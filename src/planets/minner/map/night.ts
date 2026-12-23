import { withBase } from "../../../shared/basePath";
import { mix, smooth } from "../../../universe/travel/light";
import { lamps, world } from "./world";
import { glow, steam } from "./weather";

type Pen = CanvasRenderingContext2D;
export const landscapeUrl = withBase("/images/worlds/minner/winter.webp");
export const stumpUrl = withBase("/images/worlds/minner/stump-closed.webp");
export const lastLamp = lamps[1];
const [lastX, lastY] = lastLamp;

function layer(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const c = canvas.getContext("2d");
  if (!c) throw new Error("Canvas unavailable");
  return c;
}

// The map contains baked light. Separate the light sources (dark glass when
// unlit) from their reflections on the snow (blue even in moonlight).
function moonlight(c: Pen) {
  const frame = c.getImageData(0, 0, world.width, world.height);
  const pixels = frame.data;
  for (let y = 0, i = 0; y < world.height; y++) {
    for (let x = 0; x < world.width; x++, i += 4) {
      const r = pixels[i],
        g = pixels[i + 1],
        b = pixels[i + 2];
      const warm = smooth(-60, 35, r - b);
      const house = x > 383 && x < 766 && y < 266;
      const tree = x > 582 && x < 765 && y > 449 && y < 623;
      const lamp =
        y < 880 &&
        y > 240 &&
        x < 1015 &&
        warm > 0 &&
        lamps.some(([lx, ly]) => Math.abs(x - lx) < 15 && Math.abs(y - ly) < 17);
      const box = x > 1137 && x < 1287 && y > 511 && y < 624;
      const cool = 0.22 * r + 0.48 * g + 0.3 * b;
      let red = 4 + r * 0.39 + cool * 0.14;
      let green = 8 + g * 0.46 + cool * 0.16;
      let blue = 19 + b * 0.52 + cool * 0.17;
      if (warm > 0) {
        if (lamp || house || tree || box) {
          // Warm wood still catches the moonlight. Reflect a strip of
          // night sky in the glass where the bulbs used to shine.
          const glass = smooth(105, 176, g);
          const reflection = glass * (1 - ((x + y) % 26) / 26);
          const dim = box ? 0.61 : 0.44 - 0.32 * glass;
          const tint = !lamp && b > 180 ? smooth(-6, 35, r - b) : warm;
          red = mix(red, 7 + r * 0.48 * dim + 7 * reflection, tint);
          green = mix(green, 12 + g * 0.54 * dim + 15 * reflection, tint);
          blue = mix(blue, 24 + b * 0.34 * dim + g * 0.094 + 24 * reflection, tint);
        } else if (y > 241 && b > 70) {
          // Neutralise pools on the snow without leaving dark circles.
          const amount = warm * smooth(70, 125, b);
          red = mix(red, 0.255 * b + 0.155 * g, amount);
          green = mix(green, 0.285 * b + 0.2 * g, amount);
          blue = mix(blue, 0.31 * b + 0.33 * g + 38, amount);
        }
      }
      pixels[i] = red;
      pixels[i + 1] = green;
      pixels[i + 2] = blue;
    }
  }
  c.putImageData(frame, 0, 0);

  // A folded metal star catches a little blue light even when switched off.
  c.save();
  c.translate(675, 433);
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI * i) / 5;
    const radius = i % 2 === 0 ? 18 : 8;
    c.lineTo(Math.round(Math.sin(a) * radius), Math.round(-Math.cos(a) * radius));
  }
  c.closePath();
  const steel = c.createLinearGradient(-7, -14, 7, 14);
  steel.addColorStop(0, "#8094bf");
  steel.addColorStop(0.48, "#495881");
  steel.addColorStop(0.49, "#29305a");
  steel.addColorStop(1, "#3c4779");
  c.fillStyle = steel;
  c.fill();
  c.lineWidth = 3;
  c.strokeStyle = "#191d41";
  c.stroke();
  c.restore();
}

// Cache the light and its pool of reflected colour together. Animating a
// light only needs one small alpha blend, even when the camera is zoomed in.
function lightPool(day: HTMLImageElement, x: number, y: number, rx: number, ry: number) {
  const c = layer(rx * 2, ry * 2);
  c.drawImage(day, rx - x, ry - y);
  c.scale(rx, ry);
  const mask = c.createRadialGradient(1, 1, 0.36, 1, 1, 1);
  mask.addColorStop(0, "#fff");
  mask.addColorStop(1, "#ffffff00");
  c.globalCompositeOperation = "destination-in";
  c.fillStyle = mask;
  c.fillRect(0, 0, 2, 2);
  return (pen: Pen, strength: number) => {
    if (strength <= 0) return;
    pen.globalAlpha = strength;
    pen.drawImage(c.canvas, x - rx, y - ry);
  };
}

function nightScene(day: HTMLImageElement, stump: HTMLImageElement) {
  const c = layer(world.width, world.height);
  c.drawImage(day, 0, 0);
  c.drawImage(stump, 1088, 368);
  moonlight(c);
  const lantern = lightPool(day, lastX, lastY + 33, 112, 110);
  const street = [4, 5, 2, 3, 0].map((i) => {
    const [x, y] = lamps[i];
    return lightPool(day, x, y + (i > 3 ? 10 : 32), i > 3 ? 75 : 105, i > 3 ? 57 : 107);
  });
  const windows = [
    [724, 180],
    [634, 209],
    [625, 125],
    [477, 125],
    [453, 209],
    [545, 179]
  ].map(([x, y]) => lightPool(day, x, y, 78, 62));
  const bulbs = [
    [631, 593],
    [683, 593],
    [719, 590],
    [741, 583],
    [638, 564],
    [668, 565],
    [708, 554],
    [619, 545],
    [649, 532],
    [689, 529],
    [725, 534],
    [657, 507],
    [683, 502],
    [640, 491],
    [671, 475],
    [709, 478]
  ].map(([x, y]) => lightPool(day, x, y, 37, 32));
  const star = lightPool(day, 675, 433, 54, 49);

  function lights(pen: Pen, time: number, dawn: number, waking = false, wind = 0) {
    const t = time % 7.9;
    const dip = (at: number, width: number) => smooth(at, at + 0.12, t) * smooth(at + width, at + width - 0.12, t);
    const flicker =
      0.83 + 0.06 * Math.sin(t * 4) - 0.55 * dip(1.4, 0.4) - 0.33 * dip(1.89, 0.26) - 0.7 * dip(5.35, 0.62);
    pen.save();
    lantern(pen, waking ? 1 : mix(flicker, 1, smooth(4.8, 5.4, dawn)));
    pen.globalAlpha *= 0.48;
    glow(pen, lastX, lastY, 64, "#ffb23c");
    if (dawn > 0.72) {
      // Light the boughs from the bottom up. Leave the star until last.
      bulbs.forEach((draw, i) => draw(pen, smooth(0.72, 0.93, dawn - i * 0.08)));
      star(pen, smooth(2.08, 2.44, dawn));
      if (dawn > 2.08) {
        glow(pen, 675, 433, 38 + 44 * smooth(2.99, 2.18, dawn), "#ffbc43");
      }
      street.forEach((draw, i) => draw(pen, smooth(2.53, 2.81, dawn - i * 0.22)));
      windows.forEach((draw, i) => draw(pen, smooth(3.64, 3.9, dawn - i * 0.19)));
      if (dawn > 4.9) steam(pen, 667, 40, time, 0.5, wind);
    }
    pen.restore();
  }
  return { background: c.canvas, lights };
}

export type Night = ReturnType<typeof nightScene>;
let cached: Promise<Night> | undefined;

export function loadNight() {
  if (!cached) {
    const day = new Image(),
      stump = new Image();
    day.src = landscapeUrl;
    stump.src = stumpUrl;
    cached = Promise.all([day.decode(), stump.decode()])
      .then(() => nightScene(day, stump))
      .catch((error) => {
        cached = undefined;
        throw error;
      });
  }
  return cached;
}
