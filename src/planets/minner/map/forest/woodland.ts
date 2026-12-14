import { random, smooth } from "../../../../universe/travel/light";
import { world } from "../world";
import type { ForestPass } from "./forestPass";
import { drawShadow } from "./shadow";
import { gate, lake, trailX } from "./trail";

type Pen = CanvasRenderingContext2D;
export function sheet(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(w);
  canvas.height = Math.ceil(h);
  return canvas.getContext("2d")!;
}

// Two pines and a snow-capped stone picked from winter.webp. Coordinates
// follow the ends of the branches so the dark needles keep their outline.
export function scenery(winter: HTMLImageElement) {
  function cut(x: number, y: number, w: number, h: number, path: string) {
    const c = sheet(w, h);
    c.translate(-x, -y);
    c.clip(new Path2D(path));
    c.drawImage(winter, 0, 0);
    return c.canvas;
  }
  const pine = cut(1158, 149, 164, 214,
    "M1240 152L1250 170 1263 184 1255 186 1250 193 1276 203 1290 217 1273 216 1273 225 1257 220 1263 233 1275 241 1289 245 1306 269 1292 266 1286 276 1275 268 1276 283 1297 295 1317 314 1305 315 1298 330 1287 324 1285 336 1271 324 1264 333 1251 327 1252 359 1230 359 1231 325 1214 339 1206 325 1192 334 1190 320 1172 329 1175 312 1161 315 1182 290 1199 286 1206 270 1183 277 1187 265 1167 269 1187 250 1214 237 1218 221 1204 226 1201 216 1188 219 1207 203 1229 193 1226 184 1217 184Z");
  const fir = cut(122, 711, 134, 168,
    "M196 716L205 730 214 745 207 744 204 756 225 764 241 778 229 778 232 789 214 782 222 800 251 820 236 819 241 835 226 829 225 842 208 832 205 875 185 875 185 842 170 850 169 838 144 845 146 831 127 833 150 811 159 808 171 790 154 799 155 790 139 795 152 781 178 764 180 749 169 754 176 739Z");
  const stone = cut(419, 1012, 78, 51,
    "M420 1042L426 1029 442 1016 465 1014 485 1022 493 1044 479 1059 436 1057Z");
  return { pine, fir, stone };
}

export type Scenery = ReturnType<typeof scenery>;

export function plant(c: Pen, tree: HTMLCanvasElement, x: number, y: number, size: number, flip: boolean) {
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.scale(flip ? -size : size, size);
  c.fillStyle = "#050b2596";
  c.beginPath();
  c.ellipse(0, -5, tree.width * .39, tree.width * .088, 0, 0, 2 * Math.PI);
  c.fill();
  c.drawImage(tree, -tree.width / 2, -tree.height);
  c.restore();
}

const top = gate.y - 300;
const depth = lake + 740 - top;

// Beyond the last bend the trees recede and the path blends into open snow.
function opening(y: number) {
  return smooth(lake - 950, lake + 80, y);
}

// Make one continuous bank of drifted snow at half resolution. Its
// irregular edges, wind streaks and tracks stay fixed on the way back.
function drifts() {
  const c = sheet(600, depth / 2);
  const next = random(510);
  const pixels = c.createImageData(600, c.canvas.height);
  for (let y = 0, i = 0; y < c.canvas.height; y++) {
    const z = top + 2 * y;
    const open = opening(z);
    const tracks = smooth(lake + 130, lake - 280, z);
    const mid = trailX(z) - world.width / 2;
    const bend = 5 * Math.sin(.023 * z) + 2 * Math.sin(.11 * z);
    const light = 12 * Math.sin(.012 * z) + 5 * Math.cos(.043 * z);
    for (let x = 0; x < 600; x++, i += 4) {
      const u = x * 2 - 600 - mid;
      const r = Math.abs(u);
      const width = 66 + 18 * open + bend + 4 * Math.cos(z * .08 + Math.sign(u)) + 4 * next();
      const bank = r - width;
      const wave = Math.sin(u * .024 + z * .017) + Math.sin(.007 * z - u * .045);
      const ridge = 260 + 34 * wave + 56 * Math.cos(.008 * z) + 380 * open;
      const sparkle = next();
      let l = 80 + light + 7 * wave + 6 * next();
      if (bank < 0) l += (34 + 12 * smooth(25, 70, r)) * tracks;
      else if (bank < 5) l += 52 * tracks;
      else if (bank < 12) l += 12 * tracks;
      else if (bank < 19) l -= 21 * tracks;
      l += open * (13 + 4 * Math.cos(u * .01 + z * .03));
      l -= smooth(86, ridge, r) * 48;
      if (sparkle < .024) l += 18;
      if (sparkle > .997) l += 54;
      pixels.data[i] = l * .67;
      pixels.data[i + 1] = l * .89;
      pixels.data[i + 2] = 36 + l * 1.22;
      pixels.data[i + 3] = 255 * smooth(Math.min(594, ridge + 46), Math.min(440, ridge - 65), r);
    }
  }
  c.putImageData(pixels, 0, 0);
  return c.canvas;
}

// Cache a small cutout of the near branches at the bend. The shade can
// pass behind them without rebuilding or redrawing the forest each frame.
const gap = { left: 350, top: 1600, width: 350, height: 216 };

function groundMist() {
  const c = sheet(320, 76);
  const next = random(872);
  c.fillStyle = "#819bd6";
  for (let x = 0; x < 320; x++) {
    const ridge = 36 + 8 * Math.sin(x * .05) + 4 * Math.sin(x * .12);
    const thickness = 15 + 7 * Math.sin(x * .084);
    for (let y = 0; y < 76; y++) {
      c.globalAlpha = .13 * smooth(0, 62, x) * smooth(320, 260, x)
        * smooth(thickness, 0, Math.abs(y - ridge)) * (.72 + next() * .28);
      c.fillRect(x, y, 1, 1);
    }
  }
  return c.canvas;
}

export function woodland(art: Scenery) {
  const next = random(376);
  const c = sheet(world.width, depth / 2);
  c.imageSmoothingEnabled = false;
  c.scale(.5, .5);
  c.translate(world.width / 2, -top);
  c.fillStyle = "#071434";
  c.fillRect(-701, top, 2804, depth);
  for (let y = top; y < lake + 330; y += 100) {
    for (let x = -740; x <= 2220; x += 92 + next() * 88) {
      const tree = next() < .5 ? art.pine : art.fir;
      const base = y + next() * 88, size = .95 + next(), flip = next() > .5;
      if (Math.abs(x - gate.x) > 1400 * opening(base)) plant(c, tree, x, base, size, flip);
    }
  }
  c.fillStyle = "#010a24cc";
  c.fillRect(-701, top, 2804, depth);
  const field = c.createLinearGradient(0, lake - 750, 0, lake + 200);
  field.addColorStop(0, "#15275600");
  field.addColorStop(1, "#1e345b");
  c.fillStyle = field;
  c.fillRect(-701, top, 2804, depth);
  c.drawImage(drifts(), 101, top, 1200, depth);

  for (let y = top + 140; y < lake + 160; y += 24 + next() * 40 + 100 * opening(y)) {
    const side = next() > .5 ? 1 : -1;
    const x = trailX(y) + side * (110 + next() * 72 + opening(y) * 172);
    if (next() < .24) {
      plant(c, art.stone, x, y, .45 + next() * .62, next() < .5);
      plant(c, art.stone, x - 37, y + 8, .23 + next() * .19, false);
    } else {
      for (let i = -2; i <= 2; i++) {
        for (let j = 1; j <= 5 + next() * 7; j++) {
          c.fillStyle = j > 5 ? "#93a9dc" : "#273465";
          c.fillRect(x + i * (j + 1), y - 2 * j, 3, 4);
        }
      }
    }
  }

  // A break in the canopy lights the snow between the two firs on every visit.
  const moonY = gap.top + 210;
  const moon = c.createRadialGradient(524, moonY, 15, 524, moonY, 190);
  moon.addColorStop(0, "#87a8ec85");
  moon.addColorStop(1, "#557bcc00");
  c.fillStyle = moon;
  c.fillRect(330, moonY - 200, 390, 400);

  const branches = sheet(gap.width, gap.height);
  branches.imageSmoothingEnabled = false;
  branches.scale(.5, .5);
  branches.translate(-gap.left, -gap.top);
  function fir(tree: HTMLCanvasElement, x: number, base: number, size: number, flip: boolean) {
    plant(c, tree, x, base, size, flip);
    if (base > gap.top && base - tree.height * size < gap.top + 2 * gap.height) {
      plant(branches, tree, x, base, size, flip);
    }
  }

  for (let y = top + 90; y < lake; y += 80 + next() * 55) {
    for (const side of [-1, 1]) {
      const base = y + 60 * next();
      const open = opening(base);
      for (let row = 2; row >= 0; row--) {
        if (!row && next() < .23) continue;
        if (open && next() < open) continue;
        const size = .66 + next() * (row ? .83 : 1.12);
        const distance = 105 + 92 * size + row * 140 + next() * 92 + 260 * open;
        const x = trailX(base - 124) + side * distance;
        fir(next() < .49 ? art.pine : art.fir, x, base, size, side < 0);
      }
    }
  }

  fir(art.fir, 451, 2165, .84, true);

  // The edge of the path catches more moonlight than the forest interior.
  const shade = c.createLinearGradient(0, 0, world.width, 0);
  shade.addColorStop(0, "#020921cd");
  shade.addColorStop(.39, "#06133121");
  shade.addColorStop(.61, "#06133121");
  shade.addColorStop(1, "#020921cd");
  c.fillStyle = shade;
  c.fillRect(-701, top, 2804, depth);
  const dusk = c.createLinearGradient(0, world.height, 0, lake + 200);
  dusk.addColorStop(0, "#06133117");
  dusk.addColorStop(.19, "#09154050");
  dusk.addColorStop(.42, "#01061c91");
  dusk.addColorStop(.61, "#040c2766");
  dusk.addColorStop(1, "#07173775");
  c.fillStyle = dusk;
  c.fillRect(-701, top, 2804, depth);
  const shadeLayer = sheet(gap.width, gap.height);
  return { ground: c.canvas, shadeLayer, branches: branches.canvas, mist: groundMist() };
}

type Woods = ReturnType<typeof woodland>;

export function drawGlimpse(c: Pen, woods: Woods, { kind, progress }: NonNullable<ForestPass["shadow"]>, returning: boolean) {
  const { shadeLayer: layer, branches } = woods;
  layer.clearRect(0, 0, gap.width, gap.height);
  layer.save();
  layer.globalAlpha = smooth(0, .14, progress) * smooth(1, .84, progress);
  drawShadow(layer, kind, progress, returning);
  layer.globalCompositeOperation = "destination-out";
  layer.globalAlpha = 1;
  layer.drawImage(branches, 0, 0);
  layer.restore();
  c.save();
  c.imageSmoothingEnabled = false;
  c.drawImage(layer.canvas, gap.left, gap.top, gap.width * 2, gap.height * 2);
  c.restore();
}

export function drawWoodland(c: Pen, woods: Woods, scroll: number, time: number) {
  c.save();
  c.imageSmoothingEnabled = false;
  c.drawImage(woods.ground, -701, top, 2804, depth);
  c.drawImage(woods.mist, 178 + 82 * Math.sin(time * .16), 1580, 1260, 202);
  c.drawImage(woods.mist, 78 - 119 * Math.sin(time * .12), 1898, 1110, 174);
  const fog = c.createLinearGradient(0, scroll, 0, scroll + world.height);
  const ripple = Math.sin(time * .27) * .09;
  fog.addColorStop(0, "#6786de00");
  fog.addColorStop(.29 + ripple, "#7693d928");
  fog.addColorStop(.46 + ripple, "#7693d900");
  fog.addColorStop(.72 - ripple, "#7693d916");
  fog.addColorStop(1, "#7693d900");
  c.fillStyle = fog;
  c.fillRect(-701, Math.max(top, scroll), 2804, world.height);
  c.restore();
}
