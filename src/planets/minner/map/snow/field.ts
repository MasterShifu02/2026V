import { glow, mix, random, star, tau } from "../../../../universe/travel/light";
import type { Field } from "./rolling";

type Pen = CanvasRenderingContext2D;
export function oval(c: Pen, x: number, y: number, w: number, h: number, fill: string | CanvasGradient) {
  c.fillStyle = fill;
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, tau);
  c.fill();
}

// Paint the moonlit banks and the tips of snow-heavy firs once per viewport.
export function powder({ w, h }: Field) {
  const sheet = document.createElement("canvas");
  const width = sheet.width = Math.round(w / 2.4);
  const height = sheet.height = Math.round(h / 2.4);
  const c = sheet.getContext("2d")!;
  const rand = random(221);
  const light = c.createRadialGradient(width * .48, height * .46, 0, width / 2, height / 2, Math.max(width, height) * .63);
  light.addColorStop(0, "#d2eaff");
  light.addColorStop(.52, "#9ebff1");
  light.addColorStop(.8, "#627dc5");
  light.addColorStop(1, "#394a8f");
  c.fillStyle = light;
  c.fillRect(0, 0, width, height);
  for (let i = 0; i < width * height / 43; i++) {
    c.fillStyle = ["#fffaff60", "#637acc33", "#5a72ce22", "#cafbff50"][i % 4];
    c.fillRect(Math.floor(rand() * width), Math.floor(rand() * height), 1 + Math.floor(rand() ** 5 * 14), 1);
  }
  for (const end of [0, 1]) {
    c.save();
    if (end) { c.translate(width, height); c.rotate(Math.PI); }
    for (let x = 0; x < width; x++) {
      const edge = Math.abs(2 * x / width - 1);
      const y = Math.round((end ? 6 : 10) + edge ** 3 * 23 + Math.sin(x / 14) * 2 + Math.sin(x / 6));
      for (const [offset, color] of [[7, "#698ad04a"], [4, "#5a73bd55"], [0, "#cce9ff"], [-2, "#a0c9fc"], [-5, "#7699dc"], [-9, "#5068ab"]] as const) {
        c.fillStyle = color;
        c.fillRect(x, 0, 1, y + offset);
      }
    }
    c.restore();
  }
  for (const corner of [0, 1, 2, 3]) {
    c.save();
    if (corner % 2) { c.translate(width, 0); c.scale(-1, 1); }
    if (corner > 1) { c.translate(0, height); c.scale(1, -1); }
    const count = corner === 1 ? 2 : corner === 2 ? 3 : 4;
    for (let i = 0; i < count; i++) {
      c.save();
      c.rotate(.1 + i * .42);
      const length = 34 + Math.floor(26 * rand());
      for (let j = 0; j < length; j++) {
        const depth = Math.round((1 - j / length) * 11 + Math.sin(j * 1.5) * 2 + 3);
        c.fillStyle = "#1b2959";
        c.fillRect(j, -depth, 1, depth * 2 + 2);
        c.fillStyle = j % 3 ? "#23507b" : "#2a638a";
        c.fillRect(j, -depth, 1, depth * 2 - 1);
      }
      for (let j = 1; j < length - 6; j += 5) {
        const y = Math.floor(rand() * 4) - 4;
        oval(c, j, y, 7, 5, "#5373b6");
        oval(c, j, y - 2, 7, 4, "#abcdfd");
        oval(c, j - 1, y - 3, 5, 2, "#effbff");
      }
      if (i % 2) for (const [x, y] of [[13, 7], [18, 9], [17, 4]]) {
        oval(c, x, y, 2.6, 2.6, "#581e4d");
        oval(c, x, y - 1, 2.2, 2.1, "#db3956");
        c.fillStyle = "#ffd9c5";
        c.fillRect(x - 1, y - 2, 1, 1);
      }
      c.restore();
    }
    c.restore();
  }
  return sheet;
}

export function flurries(c: Pen, { w, h }: Field, time: number) {
  for (let i = 1; i <= 72; i++) {
    const x = (i * 317.23 + Math.sin(i + time * .7) * 12 + w) % w;
    const y = (i * 173.76 + time * (11 + i % 7 * 4)) % h;
    const r = i % 3 + 1;
    c.fillStyle = "#ffffffa8";
    c.fillRect(x, y, r, r);
    if (i % 7 === 0) {
      const pulse = Math.max(0, Math.cos(time * 2 + i));
      if (pulse) star(c, x, y, 5 * pulse, "#ffffff");
    }
  }
}

export function glint(c: Pen, x: number, y: number, time: number) {
  const r = 10 + 2 * Math.cos(time * 3);
  glow(c, x, y, 32, "#ffe182", .92);
  star(c, x, y, r + 3, "#aa631e");
  star(c, x, y, r + 1, "#ffcd5a");
  star(c, x, y, r - 2, "#fffef4");
  star(c, x + 10, y - 6, 3, "#fffceb");
}

export function snowball(c: Pen, x: number, y: number, r: number, spin: number, contour?: Path2D, melt = 0) {
  const shade = c.createRadialGradient(x - r * mix(.35, .24, melt), y - r * mix(.45, .35, melt), melt, x, y, r);
  shade.addColorStop(0, "#fffefa");
  shade.addColorStop(.6 - .1 * melt, "#ecf8ff");
  shade.addColorStop(.83 - .05 * melt, "#b2d6ff");
  shade.addColorStop(1, "#6d90d3");
  if (contour) {
    c.lineWidth = mix(4, 4.95, melt);
    c.strokeStyle = "#2e498b";
    c.stroke(contour);
    c.fillStyle = shade;
    c.fill(contour);
    if (melt === 1) return;
  } else {
    oval(c, x, y, r + 2, r + 2, "#2e498b");
    oval(c, x, y, r, r, shade);
  }
  c.save();
  if (contour) c.clip(contour);
  c.globalAlpha *= 1 - melt;
  c.translate(x, y);
  c.rotate(spin);
  // Uneven packed ridges turn with the ball, while the moonlight stays fixed.
  c.lineCap = "round";
  for (let i = 0; i < 5; i++) {
    const start = i * 2.34;
    const d = r * (.49 + (i * 7 % 5) * .085);
    c.lineWidth = Math.max(1.5, r * .045);
    for (const offset of [0, 1]) {
      c.beginPath();
      c.arc(0, 0, d + offset * c.lineWidth, start, start + .18 + .09 * (i % 3));
      c.strokeStyle = offset ? "#ffffff9c" : "#78a4da65";
      c.stroke();
    }
  }
  for (let i = 0; i < 24; i++) {
    const a = i * tau / 13;
    const d = r * (.23 + (i * 7 % 11) / 16);
    c.fillStyle = i % 3 ? "#80a1d854" : "#ffffffed";
    c.fillRect(Math.cos(a) * d - 1, Math.sin(a) * d - 1, i % 4 + 2, 2);
  }
  c.restore();
}


// Snow kicked back from a loaded paw or pushed up along the rolling edge.
export function spray(c: Pen, x: number, y: number, dx: number, dy: number, phase: number, force: number) {
  if (force <= .08) return;
  c.save();
  for (let i = 0; i < 14; i++) {
    const p = (phase + i * .37) % 1;
    const travel = (10 + i * 2) * p;
    const across = ((i * 5) % 13 - 6) * (1 + p);
    const height = Math.sin(p * Math.PI) * (5 + i) * force;
    c.globalAlpha = Math.min(1, 2 * force) * (1 - p * p);
    c.fillStyle = i % 3 ? "#ffffff" : "#547cc9";
    const size = 2 + i % 3;
    c.fillRect(Math.round(x + dx * travel - dy * across), Math.round(y + dy * travel + dx * across - height), size, size);
  }
  c.restore();
}
