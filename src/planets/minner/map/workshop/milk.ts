import type { CatSprites } from "../cat";
import { spritePainter } from "../sprite";
import { milkBowl } from "./floor";

type Pen = CanvasRenderingContext2D;
const paw = spritePainter({ w: "#fff3ca", g: "#e5aa5e" });
const stamp = [
  "..w.w..",
  "w.....w",
  "...w...",
  "..www..",
  ".wwwww.",
  ".gg.gg."
];

// A glazed, footed bowl. Draw the stepped curves on the same two-pixel grid
// as the little paw print, with the warm window light along the left edge.
export function createMilkBowl() {
  const [left, top, width, height] = milkBowl.rect;
  const layer = document.createElement("canvas");
  layer.width = width;
  layer.height = height;
  const c = layer.getContext("2d")!;
  c.translate(width / 2, 24);
  c.scale(2, 2);
  function oval(y: number, w: number, h: number, color: string) {
    c.fillStyle = color;
    for (let row = -h; row < h; row++) {
      const dx = Math.round(w * Math.sqrt(1 - ((row + .5) / h) ** 2));
      c.fillRect(-dx, y + row, 2 * dx, 1);
    }
  }
  oval(13, 22, 5, "#360f2755");
  oval(13, 16, 4, "#280e24ad");
  oval(12, 14, 4, "#230e24");
  oval(11, 13, 4, "#d7914d");
  oval(6, 18, 9, "#230e24");
  oval(3, 20, 8, "#230e24");
  oval(5, 17, 8, "#172451");
  oval(3, 18, 9, "#22539a");
  oval(3, 16, 8, "#378dd1");
  c.fillStyle = "#6edbeb";
  c.fillRect(-14, 5, 2, 3);
  c.fillRect(-12, 8, 3, 1);
  oval(-1, 20, 7, "#230e24");
  oval(0, 20, 7, "#230e24");
  oval(0, 19, 6, "#e29044");
  oval(-1, 19, 6, "#ffda8d");
  oval(-1, 17, 5, "#273967");
  oval(0, 17, 4, "#bedcf6");
  oval(1, 16, 3, "#fffae7");
  paw(c, stamp, -3, 7);
  c.fillStyle = "#fff";
  c.fillRect(-8, -1, 12, 2);
  c.fillRect(7, 0, 4, 1);
  return (pen: Pen, age?: number) => {
    pen.drawImage(layer, left, top);
    if (age === undefined) return;
    const { phase, dip } = sip(age);
    pen.save();
    pen.globalAlpha = dip * (1 - phase);
    pen.strokeStyle = "#669de0";
    pen.lineWidth = 1.6;
    pen.beginPath();
    pen.ellipse(left + width / 2 - 12, top + 24, 4 + phase * 14, 2 + phase * 3.6, 0, -.95, 1.2);
    pen.stroke();
    pen.restore();
  };
}

// A few laps, a pause to swallow, then back to the milk.
function sip(age: number) {
  const cycle = age % 3.8;
  const lift = Math.max(0, 1 - Math.abs(cycle - 3.25) / .55);
  const dip = Math.min(1, Math.max(0, age / .43)) * (1 - .55 * lift * lift);
  const phase = (age * 3.5) % 1;
  return { phase, dip };
}

// Separate the profile at the scarf. The paws stay planted while Freia
// leans over the rim and tips her head down to lap at the surface.
export function drawDrinking(c: Pen, { walk }: CatSprites, age: number) {
  const { x, y } = milkBowl.stop;
  const { dip, phase } = sip(age);
  const lap = (1 + Math.cos(phase * 2 * Math.PI)) / 2;
  const cell = walk.naturalWidth / 4;
  const profile = () => c.drawImage(walk, cell, cell, cell, cell, 0, 0, 180, 180);
  c.save();
  c.translate(x, y);
  c.fillStyle = "#1b153c66";
  c.beginPath();
  c.ellipse(-4, 0, 32, 7, 0, 0, Math.PI * 2);
  c.fill();
  c.translate(-51, -84);
  c.scale(.55, .55);
  c.save();
  c.clip(new Path2D("M0 0H77V72L88 67L96 69L102 67L106 73L126 89L148 102L180 104V180H0Z"));
  profile();
  c.restore();
  c.translate(104 + 10 * dip, 93 - 7 * dip);
  c.rotate((.78 + .09 * lap) * dip);
  c.translate(-104, -93);
  if (dip > .98 && lap > .45) {
    c.fillStyle = "#fa8999";
    c.fillRect(157, 83, 8 + lap * 6, 5);
  }
  c.clip(new Path2D("M82 0H180V104L145 104L120 98L94 90L78 80L82 72Z"));
  profile();
  c.restore();
}
