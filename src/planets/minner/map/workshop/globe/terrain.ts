import { smooth, mix, random, tau } from "../../../../../universe/travel/light";
import { len, mid, R, px, py, rail, layer, noise, hash, rect, oval, pine, chalet, mountain } from "./art";
import { bake, hamlets } from "./valley";

// In the wide view the entire railway valley is a small patch of land.
export const hubX = 132, hubY = 144, patch = .20;
export const originX = rail.x - 8, originY = rail.y + rail.h - 4;
export const localX = (x: number) => hubX + (x - mid) * patch, localY = (y: number) => hubY + (y - mid) * patch;
export const timeAt = (x: number, y: number) => planetTime(localX(x), localY(y));
const lights = hamlets.map(([x, y, h]) => [x - 1, y - h * .27, h]);
const sourceX = (localX(originX) - mid) / R, sourceY = (localY(originY) - mid) / R;
const sourceZ = Math.sqrt(1 - sourceX * sourceX - sourceY * sourceY);

function planetTime(x: number, y: number) {
  const a = (x - mid) / R, b = (y - mid) / R, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
  const arc = Math.acos(Math.min(1, Math.max(-1, a * sourceX + b * sourceY + z * sourceZ)));
  const frost = .065 * noise(x * .052, y * .062) + .026 * noise(x * .13, y * .19);
  return Math.max(0, arc / 1.85 + frost * Math.min(1, arc * 4));
}

function ridges(x: number, y: number, n: number) {
  let h = 0, gain = 1;
  for (let i = 0; i < n; i++) {
    h += noise(x, y) * gain;
    const u = x * 1.78 + y * 1.09 + 8.3;
    y = y * 1.78 - x * 1.09 - 9.8;
    x = u;
    gain *= .49;
  }
  return h;
}

// Shelves of deep sea, shallows, lowland, forest and peaks, compressed near the horizon.
function cartography() {
  const height = new Float32Array(len * len), woodland = height.slice(), depth = height.slice();
  type Site = { x: number; y: number };
  const ranges: (Site & { h: number; w: number })[] = [];
  const settlements: (Site & { size: number })[] = [];
  const forest: (Site & { h: number })[] = [];
  const lamps: (Site & { size: number; delay: number; phase: number })[] = [];

  function chart() {
    const roll = random(4964);
    for (let j = 0; j < len * len; j++) {
      const x = j % len, y = Math.floor(j / len), a = (x - mid) / R, b = (y - mid) / R;
      if (a * a + b * b > 1) {
        height[j] = -2;
        continue;
      }

      const z = Math.sqrt(1 - a * a - b * b), k = 1.45 / (.45 + z);
      let u = a * k + 15, v = b * k + 5;
      const bend = ridges(u * 4, v * 4, 3);
      u += .13 * bend;
      v += .14 * ridges(v * 4, u * 4, 3);
      const d = Math.hypot(x - hubX, y - hubY);
      const continent = ridges(u * 2.85, v * 2.85, 6) + .063 + .06 * Math.sin(a * 10 + 3 * b);
      height[j] = mix(.18 + .06 * bend, continent, smooth(19, 48, d));
      woodland[j] = ridges(11 * u, 11 * v, 3) + .19 * noise(u * 53, v * 53);
      depth[j] = z;
    }

    // Keep uneven gaps between inhabited valleys, and let some follow the shoreline.
    for (let n = 0; n < 3800 && settlements.length < 36; n++) {
      const x = Math.round(roll() * 300 + 10), y = Math.round(roll() * 300 + 10), j = y * len + x;
      if (depth[j] < .32 || height[j] < .025 || height[j] > .315 || Math.hypot(x - hubX, y - hubY) < 34) continue;
      const size = roll();
      if (settlements.some(t => Math.hypot(x - t.x, y - t.y) < 19 + 11 * size + 6 * t.size)) continue;
      settlements.push({ x, y, size });
      const heading = roll() * 3.142, amount = 1 + Math.round(6 * size);
      for (let i = 0; i < amount; i++) {
        const sign = i % 2 ? 1 : -1, dx = sign * Math.ceil(i / 2) * 4.2, dy = i ? (roll() - .5) * 8 : 0;
        const ax = Math.round(x + dx * Math.cos(heading) - dy * Math.sin(heading)), ay = Math.round(y + .68 * (dx * Math.sin(heading) + dy * Math.cos(heading)));
        if (height[ax + ay * len] < .008 || lamps.some(t => (t.x - ax) ** 2 + (t.y - ay) ** 2 < 10)) continue;
        lamps.push({ x: ax, y: ay, size: i ? .46 + .47 * roll() : 1.08, delay: planetTime(ax, ay) * 1.17 + .048 * roll(), phase: roll() * tau });
      }
    }
    for (let n = 0; n < 7200; n++) {
      const x = Math.round(roll() * 316 + 2), y = Math.round(roll() * 316 + 2), j = y * len + x;
      if (height[j] < .015 || depth[j] < .13 || Math.hypot(x - hubX, y - hubY) < 26) continue;
      const h = height[j], z = depth[j];
      if (h > .304 && ranges.length < 220 && n < 3000) {
        const size = Math.min(1, (h - .24) * 3.35) * (.66 + .34 * roll());
        if (ranges.some(t => (t.x - x) ** 2 + (t.y - y) ** 2 < 29) || lamps.some(t => Math.hypot(t.x - x, t.y - y + 5) < 9)) continue;
        ranges.push({ x, y, h: (6 + 16 * size) * (.53 + .47 * z), w: (9 + 19 * size) * (.51 + .49 * z) });
      } else if (woodland[j] > .04 && h < .36 && roll() < .69) {
        forest.push({ x, y, h: (3 + roll() * 5) * (.48 + .52 * z) });
      }
    }
    ranges.sort((a, b) => a.y - b.y);
    forest.sort((a, b) => a.y - b.y);
  }
  chart();

  function bakePlanet(spring: boolean) {
    const p = layer(len), rand = random(72);
    const base = p.createImageData(len, len);
    const colors = spring ?
      [[13, 49, 128], [15, 79, 158], [21, 114, 188], [22, 159, 197], [40, 201, 203], [208, 202, 124], [156, 198, 73], [113, 183, 70], [75, 160, 72], [41, 131, 77], [39, 112, 79], [78, 138, 99], [150, 161, 142], [215, 237, 240]] :
      [[9, 25, 77], [14, 39, 95], [18, 56, 116], [26, 81, 146], [45, 117, 181], [150, 216, 250], [158, 200, 249], [145, 190, 241], [126, 172, 230], [89, 139, 205], [68, 110, 183], [102, 158, 229], [173, 211, 251], [217, 244, 255]];
    for (let j = 0; j < len * len; j++) {
      const h = height[j], w = woodland[j], x = j % len, y = Math.floor(j / len);
      if (h < -1) continue;
      const slope = (h - height[j - 1]) + .63 * (h - height[j - len]);
      const hi = h + .22 * Math.abs((y - mid) / R) ** 8;
      // Bathymetry and shore occupy entries 0–5, forests 6–10, ridges 11–13.
      const index = h < .016 ? (h < -.27 ? 0 : h < -.15 ? 1 : h < -.068 ? 2 : h < -.03 ? 3 : h < 0 ? 4 : 5)
        : hi > .55 ? 13 : hi > .44 ? 12 : h > .32 ? 11
        : w > .25 ? 10 : w > .11 ? 9 : w > -.08 ? 8 : w > -.25 ? 7 : 6;
      const relief = (h < 0 ? 0 : Math.max(-.26, Math.min(.22, Math.round(25 * slope) * .065))) + .034 * hash(x, y);
      for (let k = 0; k < 3; k++) base.data[4 * j + k] = colors[index][k] * (1 + relief);
      base.data[4 * j + 3] = 255;
    }
    p.putImageData(base, 0, 0);
    for (let i = 0; i < 1500; i++) {
      const x = Math.floor(rand() * len), y = Math.floor(rand() * len), j = y * len + x;
      if (height[j] < 0) rect(p, x, y, 1 + Math.round(rand() * 4), 1, rand() > .23 ? "#96fbff38" : "#082e6a4a");
    }
    for (const { x, y, h } of forest) {
      oval(p, x + 1, y, h * .46, h * .13, spring ? "#224a434d" : "#05296859");
      pine(p, x, y, h, spring, 0);
    }
    for (const { x, y, h, w } of ranges) {
      oval(p, x + 2, y, w * .47, h * .12, spring ? "#142c5657" : "#0a206459");
      mountain(p, x, y, h, w, spring);
    }
    for (const { x, y, size } of lamps) {
      // A few dark eaves are just visible under the lamplight.
      if (size < .75) continue;
      oval(p, x + .85, y + .45, 2.15, .58, spring ? "#2549448f" : "#183d7e82");
      p.save();
      p.translate(x + .35, y + .65);
      p.globalAlpha = .85;
      chalet(p, 0, 0, size * 3.92, spring, x % 2 === 1, false);
      p.restore();
    }
    return p.getImageData(0, 0, len, len).data;
  }
  return { bakePlanet, lamps };
}

export function landscapes() {
  const { bakePlanet, lamps } = cartography();
  return { lamps, world: atlas(true, bakePlanet), valley: atlas(false, bake) };
}

function atlas(isPlanet: boolean, bakeMap: typeof bake) {
  const data = layerData(bakeMap);
  const rnd = random(isPlanet ? 5742 : 879);
  const { day, moon, arrival, air, salt, alpha } = data;
  for (let j = 0; j < len * len; j++) {
    const x = j % len, y = Math.floor(j / len), u = isPlanet ? x : localX(x), v = isPlanet ? y : localY(y);
    const a = (u - mid) / R, b = (v - mid) / R, rr = Math.hypot(a, b);
    if (rr > 1) continue;
    const z = Math.sqrt(1 - rr * rr), light = Math.max(0, -.45 * a - .5 * b + .76 * z);
    day[j] = Math.min(1.09, .21 + .46 * z + .47 * light);
    moon[j] = .15 + .19 * z + .36 * light;
    arrival[j] = planetTime(u, v);
    air[j] = .62 * (1 - z) ** 3 + .33 * smooth(.972, 1, rr);
    salt[j] = (rnd() - .5) * 4;
    alpha[j] = isPlanet ? 255 : 255 * smooth(159, 83, Math.hypot(x - mid, y - mid));
  }
  return { ...data, isPlanet };
}

function layerData(bakeMap: typeof bake) {
  const target = layer(len);
  const moon = new Float32Array(len * len);
  return { target, field: target.createImageData(len, len), snowpack: bakeMap(false), meadow: bakeMap(true),
    moon, day: moon.slice(), arrival: moon.slice(), air: moon.slice(), salt: moon.slice(), alpha: moon.slice(), previous: "" };
}

// Light crosses the snowy planet and settles before the first snow melts.
// Returning snow has its own clock. Every window stays on through the snowfall.
export function passage(t: number, on: number, full: number, fade: number, off: number) {
  const p = smooth(on, full, t) * smooth(off, fade, t);
  return -.105 + 1.29 * p;
}

export function powerAt(power: number, delay: number) {
  return smooth(-.065, .085, power - delay);
}

const mileposts = [
  [124, 169], [148, 169], [102, 153], [167, 152], [106, 132], [154, 130],
  [90, 151], [113, 190], [64, 173], [179, 191], [192, 139], [212, 130],
  [213, 187], [226, 202], [265, 208], [283, 201], [170, 227], [145, 207],
  [99, 101], [114, 89], [148, 98], [196, 96], [253, 147], [51, 152],
  [225, 247], [200, 275], [104, 269], [44, 237], [289, 203], [267, 88], [189, 82]
];
const journey = (x: number, y: number) => Math.min(.99, timeAt(x, y) * 1.42);
export const lanterns = lights.map(([x, y, h]) => ({ x, y, h, delay: journey(x, y) }));
export const pathLamps = mileposts.map(([x, y]) => ({ x, y, delay: journey(x, y) }));
export const treeX = rail.x, treeY = rail.y + 4;
export const treeLight = journey(treeX, treeY - 6);
export const cottageLight = journey(px, py - 4);
export const cottageThaw = timeAt(px, py - 4);

export function lightWorld(map: ReturnType<typeof atlas>, power: number, season: number, approach: number, pull: number) {
  const { target, field, snowpack, meadow, day, moon, arrival, air, salt, alpha } = map;
  // At orbit distance the valley spans just 50 pixels. Repaint its
  // two transitions only while a front is passing through the valley.
  if (!map.isPlanet) {
    power = Math.min(power, .36);
    season = Math.min(season, .36);
  }

  const key = power + ":" + season + ":" + approach + ":" + Math.min(.35, pull);
  if (map.previous === key) return;
  map.previous = key;
  const out = field.data;
  const rise = smooth(.02, .35, pull);
  const horizon = py - 4 - 103 * rise;
  const band = 2 + 20 * smooth(.02, .22, pull);
  for (let j = 0; j < len * len; j++) {
    const i = j * 4;
    if (!day[j]) continue;
    if (pull < .35) {
      const d = j % len - px;
      const bank = horizon + 1.1 * Math.sin(d * .25) + Math.min(8, Math.abs(d) * .13);
      out[i + 3] = 255 * smooth(bank - band, bank + band, Math.floor(j / len));
    } else
      out[i + 3] = alpha[j];
    const distance = arrival[j], warmth = season - distance;
    const leaf = smooth(-.016, .106, warmth);
    const illuminated = powerAt(power, Math.min(1, 1.28 * distance));
    const border = leaf * (1 - leaf) * 4;
    const reflected = illuminated * (1 - leaf);
    const fog = air[j];
    const cold = mix(moon[j] * .8, 1, approach) * (1 - leaf), warm = leaf * day[j];
    for (let k = 0; k < 3; k++) {
      const ice = snowpack[i + k] * cold * (k === 0 ? .73 + .27 * approach : k === 1 ? .9 + .10 * approach : 1.13 - .13 * approach);
      const val = ice + meadow[i + k] * warm + (1 - leaf) * (k === 2 ? 16 : 4) * (1 - approach);
      const tint = reflected * snowpack[i + k] * (k === 0 ? .32 : k === 1 ? .31 : .28);
      const radiant = val + tint + border * (k === 0 ? 41 : k === 1 ? 32 : 15) + salt[j];
      out[i + k] = mix(radiant, k === 0 ? 116 : k === 1 ? 220 : 255, fog);
    }
  }
  target.putImageData(field, 0, 0);
}
