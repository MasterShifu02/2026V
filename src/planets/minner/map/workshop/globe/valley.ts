import type { Pen } from "../../../../../universe/travel/journey";
import { glow, random, tau } from "../../../../../universe/travel/light";
import { layer, len, rect, shape, oval, line, px, py, unit, rail, pine, mountain, chalet } from "./art";

export function prepareCabin(house: HTMLImageElement) {
  const sprite = layer(100, 90), frozen = layer(100, 90), sunny = layer(100, 90);
  const roomSprite = [1047, 265, 100, 90] as const;
  // The outlines follow the mural itself, including the two firs, lean-to and chimney.
  const cutout = new Path2D("M17 65L18 59L20 58L20 52L21 51L22 47L23 46L24 42L26 39L27 35L29 34L30 40L31 44L32 47L34 44L36 40L38 37L40 34L54 34L56 33L56 30L58 28L61 29L63 32L74 32L76 30L78 31L78 35L76 35L77 43L79 46L78 48L80 51L81 55L80 58L82 60L82 64L79 66L77 66L76 68L71 67L69 68L67 67L62 68L61 70L34 70L30 68L29 67L19 66Z");
  sprite.save();
  sprite.clip(cutout);
  sprite.drawImage(house, ...roomSprite, 0, 0, 100, 90);
  sprite.restore();
  const edge = sprite.getImageData(0, 0, 100, 90), snow = frozen.createImageData(100, 90), leaves = sunny.createImageData(100, 90);
  for (let j = 0; j < 9000; j++) {
    const k = j * 4, x = j % 100, y = Math.floor(j / 100);
    const r = edge.data[k], g = edge.data[k + 1], b = edge.data[k + 2], a = edge.data[k + 3];
    if (!a) continue;
    const l = .24 * r + .57 * g + .19 * b;
    const timber = r > b + 18;
    const fir = x < 31 || x > 68;
    const light = timber && g > 90;
    const cap = !fir && !timber && y < 57;
    const f = timber ? [r * .21, g * .22 + 10, b * .32 + 41] : [l * .51, g * .65, b * .78 + 26];
    const s = fir ? [l * .51, g * .81, b * .21] : cap ? [l * .88, l * .31, l * .18] : [r, g, b];
    snow.data.set([...(light ? [18, 28, 65] : f), a], k);
    leaves.data.set([...s, a], k);
  }
  frozen.putImageData(snow, 0, 0);
  sunny.putImageData(leaves, 0, 0);
  return function cabin(p: Pen, light: number, life: number, near: number) {
    const shine = Math.max(light, near);
    const bloom = life * (1 - near);
    p.save();
    p.translate(px, py);
    p.scale(unit, unit);
    p.translate(-50, -70);
    if (shine > 0)
      glow(p, 47, 59, 43, "#ffad38", .36 * shine);
    p.drawImage(frozen.canvas, 0, 0);
    p.globalAlpha = shine;
    p.drawImage(sprite.canvas, 0, 0);
    p.globalAlpha = bloom;
    p.drawImage(sunny.canvas, 0, 0);
    p.globalAlpha = shine * (1 - near) * .84;
    glow(p, 45, 62, 18, "#ffba25", .96);
    glow(p, 60, 62, 12, "#ff8e25", .88);
    p.restore();
  };
}

// Coastlines in the same coordinate space as the little cottage.
const shore = "M-30 160L24 151 34 140 42 136 41 125 50 114 64 113 73 102 75 92 66 86 52 85 41 72 10 64 20 -11 301 -14 326 84 291 86 281 105 286 114 274 125 269 140 259 143 258 153 242 160 230 158 221 168 230 177 244 183 250 193 263 192 269 182 277 170 292 168 313 153 359 183 324 337 173 329 170 312 184 298 182 283 168 274 156 275 159 260 165 257 173 243 157 237 142 240 134 231 109 226 101 214 86 216 78 211 65 209 48 192 40 191 27 179 5 180Z";
const island = "M-12 226L21 227 38 218 44 220 55 228 76 230 80 240 94 244 104 256 112 255 127 268 128 280 140 295 129 316 104 340 -14 332Z";
const stream = "M179 74Q165 87 194 97T203 124Q181 132 198 148T189 179Q169 190 183 204T174 233L157 246";
const road = "M83 100 Q76 115 91 125L94 146L84 157Q60 155 59 173T82 187Q105 176 119 193L145 199Q169 196 180 195T206 185L227 192Q228 208 254 210Q271 212 280 200";
const trail = "M135 169Q133 184 119 192L105 209M158 150Q186 139 203 142Q224 123 236 120L242 103M109 148Q101 120 91 109L76 99";
export const hamlets = [
  [80, 103, 16], [69, 107, 12], [230, 120, 20], [249, 116, 14], [220, 132, 12],
  [265, 220, 20], [247, 225, 15], [231, 214, 13], [100, 201, 18], [81, 195, 14],
  [206, 262, 17], [219, 256, 12], [75, 255, 14]
];
const hills = [
  [72, 80, 32, 41], [90, 72, 36, 45], [108, 72, 51, 60], [147, 63, 36, 50], [182, 64, 46, 54],
  [198, 69, 39, 49], [215, 76, 59, 54], [242, 80, 31, 49], [121, 89, 46, 48], [157, 89, 56, 65],
  [182, 85, 31, 48], [133, 92, 27, 30], [261, 98, 42, 40], [48, 152, 26, 28], [303, 199, 44, 52],
  [289, 213, 39, 39], [243, 271, 31, 36], [260, 271, 44, 38], [99, 294, 29, 32]
];
const woods = [
  [46, 177, 23, 26], [63, 135, 42, 23], [88, 80, 42, 18], [113, 96, 46, 17], [141, 92, 48, 23],
  [175, 105, 26, 30], [217, 89, 41, 29], [259, 93, 29, 27], [248, 144, 29, 20], [61, 194, 21, 18],
  [146, 220, 42, 23], [119, 218, 18, 20], [151, 187, 25, 12], [214, 199, 18, 12], [207, 228, 32, 28],
  [241, 247, 36, 10], [282, 233, 16, 23], [193, 287, 31, 21], [50, 244, 22, 15], [109, 285, 43, 22]
];

export function bake(spring: boolean) {
  const p = layer(len), rand = random(72854);
  p.lineJoin = "round";
  p.lineCap = "round";
  const fill = (x: number, y: number, w: number, h: number, col: string) => rect(p, x, y, w, h, col);
  const g = p.createLinearGradient(0, 0, 0, 320);
  g.addColorStop(0, spring ? "#208cbf" : "#174689");
  g.addColorStop(.48, spring ? "#197fc7" : "#182f76");
  g.addColorStop(1, spring ? "#2143a2" : "#091542");
  p.fillStyle = g;
  p.fillRect(0, 0, len, len);
  const coast = shore + " " + island, coastShape = new Path2D(coast);
  for (const [w, col] of [[24, spring ? "#167fc4" : "#1d4386"], [15, spring ? "#169ed4" : "#235998"], [9, spring ? "#30cfdb" : "#287bb4"]] as const) line(p, coast, col, w);
  for (let i = 0; i < 850; i++) {
    const x = rand() * len, y = rand() * len;
    fill(x, y, 1 + Math.floor(7 * rand()), rand() < .91 ? 1 : 2, rand() < .7 ? "#99fcff53" : "#05245b54");
  }
  p.save();
  p.translate(0, 5);
  line(p, coast, spring ? "#003957" : "#101e54", 4);
  shape(p, coast, spring ? "#976041" : "#3778b5");
  p.restore();
  line(p, coast, spring ? "#ffe595" : "#adf8ff", 4);
  shape(p, coast, spring ? "#9ad869" : "#76aff0");
  p.save();
  p.clip(new Path2D(coast));
  for (let i = 0; i < 210; i++) {
    const x = rand() * len, y = rand() * len;
    const h = rand() * 12 + 4;
    const a = rand();
    oval(p, x, y, h * 2, h, spring ? (a > .72 ? "#c8ea6a" : a > .3 ? "#75c355" : "#4fb25a") : (a > .72 ? "#b9e2ff" : a > .3 ? "#8cbffe" : "#5c9bdb"));
  }
  for (let i = 0; i < 2200; i++) {
    const x = Math.floor(rand() * len), y = Math.floor(rand() * len);
    fill(x, y, 1 + Math.floor(rand() * 4), 1, rand() < .46 ? "#fffcb241" : "#102e6c25");
  }

  // Crops, wildflowers and patches of frost
  for (let i = 0; i < 90; i++) {
    const x = rand() * len, y = rand() * len;
    for (let j = 0; j < 6; j++) {
      const a = x + rand() * 11, b = y + rand() * 6;
      fill(a, b, 1, 2, spring ? "#378146" : "#5c82b5");
      fill(a, b, 2, 1, spring ? ["#ffde57", "#fffbb6", "#fb6380"][i % 3] : "#d3fcff");
    }
  }
  p.restore();
  for (const route of [trail, road]) {
    line(p, route, spring ? "#b9833d" : "#658dd6", 5);
    line(p, route, spring ? "#ffdf8c" : "#b4dfff", 3);
  }
  for (const [w, col] of [[13, spring ? "#327247" : "#415ea1"], [11, spring ? "#ffd782" : "#abcaff"], [9, spring ? "#27badd" : "#4183cc"], [5, spring ? "#1c8bd0" : "#62b1ed"]] as const) line(p, stream, col, w);
  shape(p, "M160 237L170 238L163 248L155 252L145 249Z", spring ? "#169ed4" : "#326db0");
  shape(p, "M158 241L165 241L157 248L149 248Z", spring ? "#7ae4f2" : "#bbefff");
  for (const [x, y] of [[191, 142], [178, 195]]) {
    fill(x - 10, y - 2, 20, 7, "#392340");
    fill(x - 11, y - 4, 22, 6, "#84432b");
    for (let a = -10; a < 11; a += 3) fill(x + a, y - 3, 2, 5, spring ? "#fbbf5e" : "#aaaad2");
    fill(x - 11, y - 4, 22, 1, spring ? "#603423" : "#223461");
    fill(x - 11, y + 2, 22, 1, spring ? "#603423" : "#223461");
    for (const a of [-9, 8]) {
      fill(x + a, y - 6, 2, 7, "#57293c");
      fill(x + a, y - 6, 2, 2, spring ? "#ffdb79" : "#e5ffff");
    }
  }

  const things: {
    x: number;
    y: number;
    h: number;
    type: string;
    v: number;
  }[] = [];
  const add = (x: number, y: number, h: number, type: string, v = 0) => things.push({ x, y, h, type, v });
  for (const [x, y, h, w] of hills) add(x, y, h, "peak", w);
  for (const [x, y, h] of hamlets) add(x, y, h, "house", rand());
  for (const [x, y, w, h] of woods) {
    for (let n = 0; n < w * .32; n++) {
      let a = Math.floor(x + (rand() - .5) * w), b = Math.floor(y + (rand() - .5) * h);
      const size = 9 + Math.round(rand() * 12), v = rand();
      if (Math.hypot((a - rail.x) / 37, (b - rail.y) / 32) < 1 || Math.hypot((a - px) / 26, (b - py) / 18) < 1 || hamlets.some(([u, v, h]) => Math.abs(a - u) < .55 * h && Math.abs(b - v) < h * .77)) continue;
      if ((a - 160) ** 2 + (b - 160) ** 2 > 149 ** 2 || !p.isPointInPath(coastShape, a, b)) continue;
      add(a, b, size, "pine", v);
    }
  }
  for (const [x, y, h] of [[84, 145, 20], [77, 148, 14], [94, 170, 23], [86, 166, 19], [102, 177, 16], [162, 187, 20], [171, 166, 19], [177, 162, 15], [170, 126, 19], [165, 119, 23], [94, 121, 15], [206, 155, 17], [212, 154, 15], [150, 117, 14], [112, 100, 18], [132, 98, 16], [96, 138, 14], [103, 119, 17], [158, 131, 18], [168, 147, 14]]) add(x, y, h, "pine", rand());
  for (const { x, y, h, type, v } of things.sort((a, b) => a.y - b.y)) {
    oval(p, x + 2, y, .48 * h, .12 * h, spring ? "#133f4661" : "#09377c68");
    if (type === "peak")
      mountain(p, x, y, h, v, spring);
    if (type === "house")
      chalet(p, x, y, h, spring, v > .5, v < .3);
    if (type === "pine")
      pine(p, x, y, h, spring, v);
  }

  // A little lane leads from the front door down to the loop.
  const frost = spring ? "#c0df6b" : "#c1e3ff";
  oval(p, px, py - 1, 22, 9, frost);
  oval(p, px - 1, py - 2, 19, 8, spring ? "#c8e072" : "#ebfaff");
  line(p, "M124 125Q124 132 134 138", spring ? "#9e7434" : "#81b2e3", 5);
  line(p, "M124 125Q124 132 134 138", spring ? "#f9d776" : "#eff8ff", 3);
  for (let i = 0; i < 5; i++) fill(px - 6 + i * 2, py + 3 + i * 2, 2, 1, spring ? "#c48740" : "#a4c5ec");
  for (const d of [-1, 1]) {
    fill(px + d * 15 - 4, py + 5, 9, 2, spring ? "#a65a27" : "#836479");
    fill(px + d * 15 - 4, py + 4, 9, 1, spring ? "#f6ca69" : "#e5faff");
    for (let i = -4; i <= 4; i += 4) {
      fill(px + d * 15 + i, py + 3, 1, 5, spring ? "#74412e" : "#4b4163");
      fill(px + d * 15 + i, py + 3, 1, 1, spring ? "#ffdf94" : "#ffffff");
    }
  }

  // The track is entirely in front of the house. Keep its interior open for the tree.
  const { x: rx, y: ry, w: rw, h: rh } = rail;
  oval(p, rx, ry, rw + 3, rh + 3, spring ? "#8ecb4a" : "#98cef7");
  oval(p, rx, ry, rw - 1, rh - 1, spring ? "#a7d857" : "#d0ecff");
  oval(p, rx - 1, ry - 2, rw - 4, rh - 4, spring ? "#abe363" : "#e6f7ff");
  for (let j = 0; j < 36; j++) {
    const a = rand() * tau, dx = Math.sin(a) * (9 + rand() * 12), dy = Math.cos(a) * (4 + rand() * 6);
    fill(rx + dx, ry + dy, 2, 1, spring ? ["#579c3c", "#ffdb62", "#ff7979"][j % 3] : "#a2cdee");
  }
  oval(p, px - 4, py + 3, 2.6, 1.5, spring ? "#649131" : "#8eb2d9");
  oval(p, px - 4, py + 2.8, 1.9, 1.2, spring ? "#ffe565" : "#775232");
  fill(px - 5, py + 2, 2, 1, spring ? "#ffc362" : "#f6d668");
  oval(p, px + 11, py + 1, 1.9, 1.2, spring ? "#779341" : "#4a719e");
  fill(px + 10, py, 2, 1, spring ? "#fcc037" : "#fbfcff");
  const loop = new Path2D();
  loop.ellipse(rx, ry, rw, rh, 0, 0, tau);
  p.lineWidth = 4;
  p.strokeStyle = spring ? "#b88442" : "#547ebb";
  p.stroke(loop);
  for (let j = 0; j < 45; j++) {
    const a = j * tau / 45;
    p.save();
    p.translate(rx + rw * Math.cos(a), ry + rh * Math.sin(a));
    p.rotate(Math.atan2(rw * Math.sin(a), rh * Math.cos(a)));
    fill(-2, -.5, 5, 1, spring ? "#673239" : "#23375c");
    p.restore();
  }
  for (const k of [-1, 1]) {
    p.beginPath();
    p.ellipse(rx, ry, rw + k, rh + k, 0, 0, tau);
    p.strokeStyle = spring ? "#4c2831" : "#233761";
    p.lineWidth = 1;
    p.stroke();
  }

  const platform = ry + rh + 2;
  fill(rx - 13, platform, 26, 4, "#382744");
  fill(rx - 13, platform, 26, 2, spring ? "#ffbd54" : "#c7eaff");
  for (let i = 0; i < 12; i++) fill(rx - 12 + i * 2, platform + 2, 1, 1, spring ? "#c67833" : "#738ece");
  for (const x of [rx - 13, rx + 12]) {
    fill(x, platform - 4, 1, 6, "#392545");
    fill(x - 1, platform - 5, 3, 3, "#2b1d32");
    fill(x, platform - 5, 1, 2, spring ? "#fff287" : "#7587c7");
  }
  return p.getImageData(0, 0, len, len).data;
}
