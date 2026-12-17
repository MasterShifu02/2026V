import { glow } from "../weather";
import type { Furnishing } from "./floor";

type Pen = CanvasRenderingContext2D;
export type Reaction = { item: Furnishing; start: number };

// Clip weather to the glass, clear of the brass telescope and the photo.
function panes() {
  const glass = new Path2D();
  for (const [left, right, bottom] of [
    [444, 469, 221], [475, 503, 207], [510, 536, 196], [552, 584, 199],
    [600, 658, 188], [665, 735, 138], [743, 803, 127], [810, 859, 198],
    [861, 947, 178], [970, 1010, 183], [1030, 1071, 196],
    [1080, 1127, 211], [1136, 1183, 220], [1191, 1238, 232]
  ]) glass.rect(left, 37, right - left, bottom - 37);
  return glass;
}

const tau = Math.PI * 2;

function dial(c: Pen) {
  const now = new Date();
  const minutes = now.getMinutes();
  c.save();
  c.translate(1333, 129);
  const brass = c.createRadialGradient(-3, -2, 7, 0, 0, 28);
  brass.addColorStop(0, "#ffdc9f");
  brass.addColorStop(.78, "#ffb86a");
  brass.addColorStop(1, "#c46734");
  c.fillStyle = brass;
  c.beginPath();
  c.arc(0, 0, 26, 0, tau);
  c.fill();
  c.fillStyle = "#461728";
  for (let i = 0; i < 12; i++) {
    c.fillRect(-1, -26, 2, i % 3 ? 4 : 6);
    c.rotate(tau / 12);
  }
  function hand(angle: number, length: number, width: number) {
    c.save();
    c.rotate(angle);
    c.fillRect(-width / 2, -length, width, length + 3);
    c.restore();
  }
  hand(tau * (now.getHours() + minutes / 60) / 12, 14, 4);
  hand(tau * minutes / 60, 21, 2);
  c.fillStyle = "#ffcc64";
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}

function respond(c: Pen, { item, start }: Reaction, time: number) {
  const [x, y, w, h] = item.rect;
  const phase = time ? (time - start) / 1.6 : .5;
  c.globalAlpha = .7 * Math.sin(phase * Math.PI);
  if (item.id === "telescope") {
    glow(c, 759, 154, 39, "#80eaff");
    for (const star of [837, 877]) glow(c, star, 87, 64, "#bdfbff");
  } else if (item.id === "globe") {
    glow(c, 1097, 317, 70, "#8adfff");
  } else if (item.id === "vinyl") {
    c.fillStyle = "#ffdb84";
    for (let i = 0; i < 3; i++) {
      const angle = phase * tau + i * .16;
      c.fillRect(Math.round(1319 + Math.cos(angle) * 32), Math.round(654 + Math.sin(angle) * 30), 4, 4);
    }
    glow(c, 1319, 654, 55, "#ff4b26");
  } else {
    // A reflection runs across the photograph or the journal page.
    c.save();
    c.beginPath();
    c.rect(x + 15, y + 15, w - 30, h - 30);
    c.clip();
    glow(c, x + w * phase, y + h / 2, 54, "#ffdea4");
    c.restore();
  }
}

export function roomLights() {
  const glass = panes();
  return (c: Pen, time: number, reaction?: Reaction) => {
    dial(c);
    c.save();
    c.globalCompositeOperation = "screen";
    if (reaction) respond(c, reaction, time);
    if (time) {
      c.save();
      c.clip(glass);
      c.globalAlpha = .24;
      glow(c, 742 + Math.sin(time * .33) * 167, 76, 155, "#37ebc8");
      glow(c, 837, 87, 22 + 12 * Math.sin(time * 1.9), "#c2f5ff");
      glow(c, 877, 87, 20 + 9 * Math.cos(time * 2.3), "#c2f5ff");
      c.fillStyle = "#e5f6ff";
      for (let i = 0; i < 88; i++) {
        const size = 2 + i % 3;
        const x = 444 + i * 307 % 794 + 11 * Math.sin(i + time * .6);
        const y = 37 + (i * 73 + time * (7 + size * 4)) % 196;
        c.globalAlpha = .16 * size;
        c.fillRect(Math.round(x), Math.round(y), size, size);
      }
      c.restore();

      c.globalAlpha = .18 + .045 * Math.sin(4 * time) + .03 * Math.cos(9 * time);
      for (const [x, y] of [[863, 842], [177, 117], [1255, 425]]) glow(c, x, y, 74, "#ffa534");
      c.beginPath();
      c.arc(1098, 314, 43, 0, tau);
      c.clip();
      c.fillStyle = "#fff";
      c.globalAlpha = .7;
      const swirl = reaction?.item.id === "globe" ? Math.sin((time - reaction.start) * Math.PI / 1.6) : 0;
      for (let i = 0; i < 24; i++) {
        const x = 1056 + (i * 31) % 84 + Math.sin(time + i) * 4 + swirl * 17 * Math.cos(time * 6 + i);
        c.fillRect(Math.round(x), Math.round(272 + (i * 47 + time * 13) % 84 - swirl * 16), 3, 3);
      }
    }
    c.restore();
  };
}
