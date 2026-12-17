import { glow } from "../weather";
import type { Point } from "../world";
import { glitterBox } from "./floor";

type Pen = CanvasRenderingContext2D;
const colors = ["#ffd568", "#ff8bdd", "#9feaff", "#fff4c4", "#d6acff"];
const [left, top, width] = glitterBox.rect;
const center = left + width / 2;

function sparkle(c: Pen, x: number, y: number, size: number, color: string) {
  x = Math.round(x);
  y = Math.round(y);
  const r = Math.round(size);
  if (r < 1) return;
  if (r >= 4) glow(c, x, y, r * 2, color);
  c.fillStyle = color;
  c.fillRect(x - 1, y - r, 2, 2 * r);
  c.fillRect(x - r, y - 1, 2 * r, 2);
  if (r >= 4) {
    c.fillStyle = "#fffde3";
    c.fillRect(x - 2, y - 2, 4, 4);
  }
}

// Cache the two halves separately so Freia sits behind the brass lip.
function boxLayer(front: boolean) {
  const layer = document.createElement("canvas");
  layer.width = 64;
  layer.height = 48;
  const c = layer.getContext("2d")!;
  const ink = "#210f29", brass = "#dd8127", light = "#ffdf83", shade = "#78321f";
  function rect(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  if (!front) {
    // Looking down into the box, with the rim widening toward the player.
    for (let y = 0; y < 22; y++) {
      const inset = Math.max(0, 6 - Math.floor(y / 3));
      rect(inset, y, 64 - 2 * inset, 1, ink);
      if (!y) continue;
      rect(inset + 1, y, 62 - 2 * inset, 1, y === 1 ? light : brass);
      if (y > 2) rect(inset + 2, y, 60 - 2 * inset, 1, y === 3 ? light : "#632153");
      if (y > 5) rect(inset + 4, y, 56 - 2 * inset, 1, y < 10 ? "#35194c" : "#943979");
    }
    let seed = 41;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const flecks = ["#ef63ae", "#b04397", "#ff93dd", "#753483", "#ffb2ed", ...colors];
    for (let x = 4; x < 60; x++) {
      const edge = 8 + Math.floor(Math.abs(32 - x) / 7 + 2 * random());
      for (let y = edge; y < 21; y++) rect(x, y, 1, 1, flecks[Math.floor(random() * flecks.length)]);
    }
  } else {
    for (const x of [4, 52]) {
      rect(x, 41, 8, 5, ink);
      rect(x + 1, 42, 6, 3, shade);
      rect(x + 2, 42, 2, 3, brass);
    }
    rect(1, 20, 62, 24, ink);
    rect(2, 22, 60, 20, "#39204d");
    rect(4, 26, 56, 12, "#69356d");
    rect(5, 27, 54, 1, "#9a4d87");
    rect(5, 37, 54, 1, "#321735");
    for (const y of [19, 39]) {
      rect(0, y, 64, 5, ink);
      rect(1, y + 1, 62, 3, shade);
      rect(2, y + 1, 60, 2, brass);
      rect(3, y + 1, 55, 1, light);
    }
    for (const x of [4, 54]) {
      rect(x, 21, 6, 21, shade);
      rect(x + 1, 21, 4, 20, brass);
      rect(x + 1, 22, 1, 18, light);
      for (const y of [24, 35]) {
        rect(x + 2, y, 2, 3, shade);
        rect(x + 2, y, 2, 1, light);
      }
    }
    for (const x of [16, 48]) {
      rect(x, 29, 1, 7, light);
      rect(x - 2, 32, 5, 1, light);
      rect(x - 1, 31, 3, 3, "#fff4bc");
    }
    // Garnet heart set in a gold bezel.
    const heart = ["..gggg..gggg..",".gwwrrggrrrrg.","gwwrrrppprrrrg","gwrrrppppprrrg",
      "grrrpppppppprg",".grrppppppppg.","..grpppppppg..","...gppppppg...","....gppppg....",".....gppg.....","......gg......"];
    const palette: Record<string, string> = { g: light, w: "#fff1d6", r: "#ff7382", p: "#c11852" };
    heart.forEach((row, y) => [...row].forEach((ch, x) => {
      if (ch !== ".") rect(25 + x, 26 + y, 1, 1, palette[ch]);
    }));
  }
  return layer;
}

export class Glitter {
  private back = boxLayer(false);
  private front = boxLayer(true);
  private landed = -Infinity;
  private until = -Infinity;
  private trail: (Point & { birth: number })[] = [];

  land(time: number) { this.landed = time; }
  leave(time: number) { this.until = time + 15; }

  drawBox(c: Pen, time: number) {
    c.save();
    c.imageSmoothingEnabled = false;
    c.fillStyle = "#2e102a80";
    c.beginPath();
    c.ellipse(center, top + 88, 68, 10, 0, 0, Math.PI * 2);
    c.fill();
    glow(c, center, top + 20, 88, "#ef75c8");
    c.drawImage(this.back, left, top, width, 96);
    c.drawImage(this.front, left, top, width, 96);
    for (let i = 0; i < 12; i++) {
      const phase = time * 1.1 + i * 2.4;
      sparkle(c, center - 46 + i * 8, top + 11 + (i * 17 % 23) + Math.sin(phase) * 9,
        3 + 3 * Math.sin(phase), colors[i % colors.length]);
    }
    c.restore();
  }

  // Only cover the paws while inside the box, never during the high arc.
  coverPaws(c: Pen) {
    c.save();
    c.imageSmoothingEnabled = false;
    c.drawImage(this.front, left, top, width, 96);
    c.restore();
  }

  drawSparkles(c: Pen, time: number, cat: Point, inside: boolean, moving: boolean) {
    if (!time) return;
    const elapsed = time - this.landed;
    if (elapsed >= 0 && elapsed < 1.3) {
      for (let i = 0; i < 36; i++) {
        const t = elapsed - (i % 5) * .033;
        if (t <= 0) continue;
        const y = top + 25 - (185 + i * 67 % 240) * t + 380 * t * t;
        if (y > top + 32) continue;
        const x = center + Math.sin(i * 2.4) * (28 + 85 * t);
        if (Math.abs(x - cat.x) < 26 && Math.abs(y - cat.y + 16) < 21) continue;
        sparkle(c, x, y,
          (1 - t * .8) * (4 + i % 6), colors[i % colors.length]);
      }
    }
    if (inside || time < this.until) {
      const fade = inside ? 1 : Math.min(1, this.until - time);
      for (let i = 0; i < 8; i++) {
        const t = (time * 1.4 + i * .371) % 1;
        sparkle(c, cat.x + (i % 2 ? 1 : -1) * (34 + 11 * Math.cos(i * 2.4)), cat.y + 20 - t * 68,
          6 * fade * Math.sin(Math.PI * t), colors[i % colors.length]);
      }
      const last = this.trail[this.trail.length - 1];
      if (!inside && moving && (!last || time - last.birth > .055)) this.trail.push({ ...cat, birth: time });
    }
    while (this.trail.length && time - this.trail[0].birth > .85) this.trail.shift();
    for (const p of this.trail) {
      const t = time - p.birth;
      sparkle(c, p.x + 16 * Math.sin(p.birth * 38), p.y + 39 - 26 * t, 5 - 6 * t,
        colors[Math.floor(p.birth * 17) % colors.length]);
    }
  }
}
