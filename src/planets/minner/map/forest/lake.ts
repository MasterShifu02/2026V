import { random } from "../../../../universe/travel/light";
import { world } from "../world";
import { iceCarving } from "./iceCarving";
import { lakeVisitor } from "./lakeVisitor";
import type { IceStory } from "./iceStory";
import { drawBench } from "./bench";
import { northernLights } from "../aurora";
import { plant, sheet, type Scenery } from "./woodland";

type Pen = CanvasRenderingContext2D;
const water = 217;
export const lakeHeight = 420;
const seat = 343;
// Extra shoreline below the frame lets the camera tilt up without
// separating Freia from the seat during the transition.
const sceneHeight = lakeHeight + 140;
export const seatY = seat / lakeHeight * world.height;

// The rock and the tappable Walkman share a landmark across camera sizes.
export function radioRock(width: number) {
  return { x: Math.min(123, width / 2 - 18), y: seat - 41 };
}

// Rough ridgelines with snow gathering on the sides of each peak. Lower,
// darker ridges cover the feet of the ranges behind them.
function mountain(c: Pen, seed: number, base: number, amplitude: number, colors: string[]) {
  const next = random(seed);
  const w = c.canvas.width;
  let x = -112;
  while (x < w + 100) {
    const peak = base - Math.round((.42 + next() * .58) * amplitude);
    const spread = Math.round(55 + next() * 80);
    for (let side = -1; side <= 1; side += 2) {
      let noise = 0;
      for (let j = 0; j < spread; j++) {
        noise = noise * .95 + (next() - .5) * 2.4;
        const y = Math.round(peak + j * (base - peak) / spread + noise);
        const u = x + j * side;
        if (y >= base) continue;
        c.fillStyle = colors[0];
        c.fillRect(u, y, 1, water - y);
        const ridge = Math.sin(j * .24) + .7 * Math.cos(j * .45) + 1.8 * next();
        const snow = (1 - j / spread) * (side > 0 ? 6 : 14) * (1.1 + .53 * ridge);
        for (let row = 0; row < snow; row++) {
          const streak = row + j * .4 + next() * 1.5;
          const lit = Math.sin(streak * .6) + Math.sin(streak * .23);
          c.fillStyle = colors[lit > .6 && side < 0 ? 3 : lit > 0 ? 2 : 1];
          c.fillRect(u, y + row, 1, 1);
        }
        c.fillStyle = colors[side > 0 ? 2 : 3];
        c.fillRect(u, y, 1, 1);
      }
    }
    x += Math.round(spread * (.64 + next() * .61));
  }
}

function valley(w: number) {
  const c = sheet(w, water);
  mountain(c, 48, 198, 63, ["#293d71", "#354882", "#536aad", "#91a8dc"]);
  mountain(c, 541, 215, 42, ["#152653", "#1d3566", "#2b4779", "#536192"]);
  for (const [i, color] of ["#142452", "#0d1a3b", "#070f28"].entries()) {
    c.fillStyle = color;
    for (let x = 0; x < w; x++) {
      const edge = Math.abs(2 * x / w - 1);
      const base = Math.floor(203 + i * 6 - edge * edge * (19 + i * 2)
        + 3 * Math.sin(x * .038 + i * 4) + Math.sin(x * .13 + i));
      c.fillRect(x, base, 1, water - base);
    }
  }
  return c.canvas;
}

function shoreline(w: number, art: Scenery) {
  const c = sheet(w, sceneHeight);
  const next = random(1412);
  const edge = (x: number) => 304 + 10 * Math.cos((x - w / 2) * .037) + 4 * Math.cos(.1 * x)
    - 32 * Math.pow(Math.abs(2 * x / w - 1), 2);
  // Hairline fractures and little shards of moonlight locked in the ice.
  for (let i = 0; i < w * 1.65; i++) {
    const x = w * next(), y = water + next() * 95;
    c.fillStyle = next() < .4 ? "#08164244" : "#95d4f53d";
    c.fillRect(Math.round(x), Math.round(y), Math.ceil(1 + 19 * next()), 1);
  }
  for (const sign of [-1, 1]) {
    let x = w / 2 + sign * w * .23;
    let y = 338;
    for (let i = 0; i < 9; i++) {
      const b = x + sign * (next() - .48) * 105;
      const h = Math.round(next() * 11 + 4);
      for (let j = 0; j < h; j++) {
        c.fillStyle = "#92cefa66";
        c.fillRect(Math.round(x + (b - x) * j / h), y - j, (b - x) / h + 1, 1);
      }
      x = b;
      y -= h;
    }
  }

  for (let x = 0; x < w; x++) {
    const y = Math.round(edge(x) + next() * 3);
    c.fillStyle = "#101d40";
    c.fillRect(x, y - 2, 1, sceneHeight - y + 2);
    c.fillStyle = "#8bb2ea";
    c.fillRect(x, y, 1, 2);
    c.fillStyle = "#486394";
    c.fillRect(x, y + 2, 1, 5 + next() * 3);
    c.fillStyle = "#334978";
    c.fillRect(x, y + 7, 1, sceneHeight - y);
    c.fillStyle = "#283964";
    c.fillRect(x, y + 20 + 4 * Math.sin(.08 * x), 1, sceneHeight - y);
  }
  for (let i = 0; i < w * 3; i++) {
    const x = Math.round(next() * w), y = Math.floor(280 + next() * 140);
    if (y <= edge(x) + 3) continue;
    c.fillStyle = next() < .3 ? "#9cbdec44" : "#0b1c4044";
    c.fillRect(x, y, 1 + Math.floor(next() * 5), 1);
  }
  c.imageSmoothingEnabled = false;
  const rock = radioRock(w);
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const x = w / 2 + sign * (62 + next() * w * .4);
      const size = .12 + next() * .32;
      if (Math.abs(x - w / 2 - rock.x) < 19) continue;
      // Keep the snowy tops out of the writing, including on narrow phones.
      const clearance = Math.abs(x - w / 2) < 94 ? 267 + size * 51 : 0;
      plant(c, art.stone, x, Math.max(clearance, edge(x) + 7), size, sign < 0);
    }
  }
  plant(c, art.stone, w / 2 + rock.x, rock.y, .32, false);
  for (let i = 0; i < w * 2; i++) {
    c.fillStyle = next() < .3 ? "#9cbdec44" : "#0b1c4044";
    c.fillRect(Math.floor(next() * w), lakeHeight + Math.floor(next() * (sceneHeight - lakeHeight)), 3, 1);
  }
  c.globalCompositeOperation = "source-atop";
  const blue = c.createLinearGradient(0, 286, 0, lakeHeight);
  blue.addColorStop(0, "#0c195c69");
  blue.addColorStop(1, "#01071bd8");
  c.fillStyle = blue;
  c.fillRect(0, 0, w, sceneHeight);
  c.globalCompositeOperation = "source-over";
  drawBench(c, w / 2, seat);
  return c.canvas;
}

export function lakeView(width: number, art: Scenery) {
  const w = Math.ceil(width * lakeHeight / world.height);
  const c = sheet(w, sceneHeight);
  const sky = sheet(w, water);
  const aurora = northernLights(w);
  const engrave = iceCarving(w);
  const visit = lakeVisitor();
  const peaks = valley(w), bank = shoreline(w, art);
  const ice = c.createLinearGradient(0, water, 0, 321);
  ice.addColorStop(0, "#7798c155");
  ice.addColorStop(.35, "#14264766");
  ice.addColorStop(1, "#162c59ba");
  let previous = -Infinity;
  let previousLight = -1;
  let previousMessage = "";
  return (time: number, intensity: number, story: IceStory, visitor?: number) => {
    if (visitor === undefined && Math.abs(time - previous) < .045 && previousLight === intensity && previousMessage === story.message) {
      return c.canvas;
    }
    previousMessage = story.message;
    previous = time;
    previousLight = intensity;
    sky.drawImage(aurora(time, intensity), 0, 0, w, water);
    sky.drawImage(peaks, 0, 0);
    c.drawImage(sky.canvas, 0, 0);
    // Reflect the live sky and the mountains together, broken into ice floes.
    for (let i = 0; i < 105; i++) {
      const y = water - 1 - i * 2;
      const dx = Math.round(1.5 * Math.sin(i * .71) + Math.cos(i * 3.4));
      c.drawImage(sky.canvas, 0, y, w, 2, dx - 3, water + i, w + 6, 1);
    }
    c.fillStyle = ice;
    c.fillRect(0, water, w, 105);
    // Snow, fractures and the shoreline pass over the cuts in the ice.
    engrave(c, story, time === 0);
    if (visitor !== undefined) visit(c, visitor);
    c.drawImage(bank, 0, 0);
    return c.canvas;
  };
}
