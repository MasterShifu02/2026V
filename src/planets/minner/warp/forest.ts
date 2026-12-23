import { random } from "../../../universe/travel/light";
import type { Pen } from "../../../universe/travel/journey";

// Bake individual snow-laden boughs once. They pass at different speeds as the
// camera rises above the pines and the playable clearing comes into view.
function pine(seed: number) {
  const tree = document.createElement("canvas");
  tree.width = 320;
  tree.height = 512;
  const c = tree.getContext("2d")!;
  const rng = random(seed);
  c.translate(160, 0);
  c.fillStyle = "#182645";
  c.fillRect(-6, 32, 12, 480);
  for (let tier = 7; tier >= 0; tier--) {
    const reach = 22 + tier * 16;
    const root = 8 + tier * 49;
    for (let i = 0; i < 9; i++) {
      const direction = i % 2 === 0 ? 1 : -1;
      const x = direction * reach * (1 - i * 0.107) * (0.88 + rng() * 0.23);
      const base = root + 2.7 * i;
      const y = base + 53 + tier * 6.7 + 12 * rng();
      const broad = 6 + i * 0.78 + tier * 1.38;
      const slope = (p: number) => base + (y - base) * Math.pow(p, 0.8);
      const scallop = Array.from({ length: 15 }, () => rng());
      function bough(offset: number, thickness: number, color: string) {
        c.beginPath();
        c.moveTo(0, base + offset);
        for (let j = 1; j <= 14; j++) {
          const u = j / 14;
          const r = thickness * Math.sin(u * Math.PI);
          c.lineTo(x * u, slope(u) + offset - r * (1 + scallop[j] * 0.43));
        }
        for (let j = 14; j > 0; j--) {
          const u = j / 14;
          const r = thickness * Math.sin(u * Math.PI);
          c.lineTo(x * (u - 0.024), slope(u) + offset + r * (1 + scallop[j] * 0.65));
          c.lineTo(x * (u - 0.038), slope(u) + offset + r * 0.53);
        }
        c.closePath();
        c.fillStyle = color;
        c.fill();
      }
      bough(15, broad * 1.46, "#0c2049");
      bough(10, broad * 1.25, i % 2 ? "#1d3976" : "#243e79");
      bough(3, broad, "#4968a9");
      bough(-3, broad * 0.81, i % 2 ? "#95b4ed" : "#769ada");
      bough(-7, broad * 0.58, i % 2 ? "#deeaff" : "#bdceff");
    }
  }
  return tree;
}

let trees: HTMLCanvasElement[] | undefined;
export function forest(c: Pen, w: number, h: number, fly: number) {
  if (!trees) trees = [pine(135), pine(864)];
  c.save();
  const opacity = c.globalAlpha;
  for (let i = 0; i < 12; i++) {
    const side = i % 2 ? 1 : -1;
    const z = i / 12;
    const height = h * (0.34 + 0.49 * z);
    const x = w * (0.5 + side * (0.135 + z * 0.26 + fly * 0.35));
    const y = h * (0.49 + 0.16 * Math.cos(i * 5) + fly * (0.25 + z * 0.39));
    c.globalAlpha = opacity * (0.52 + z * 0.48);
    c.drawImage(trees[i % 2], x - height * 0.3125, y, height * 0.625, height);
  }
  c.restore();
}
