import { siteConfig } from "../../../app/siteConfig";
import type { Frame, Pen } from "../../../universe/travel/journey";
import { dot, glow, line, random, smooth, star } from "../../../universe/travel/light";
import { boxArt } from "../map/gift/boxArt";

export type Visitor = "paw" | "eyes" | undefined;

// Fade everything except the eyes into the glass. Mask on a separate surface
// so that the stars and the locomotive remain visible through the reflection.
function mirror(portrait: HTMLImageElement) {
  const layer = document.createElement("canvas");
  layer.width = layer.height = 256;
  const c = layer.getContext("2d")!;
  c.drawImage(portrait, 0, 0, 256, 256, 0, 0, 256, 256);
  c.globalCompositeOperation = "destination-in";
  c.translate(139, 80);
  c.scale(1, 0.76);
  const fade = c.createRadialGradient(0, 0, 0, 0, 0, 112);
  fade.addColorStop(0, "#fff");
  fade.addColorStop(0.24, "#fff");
  fade.addColorStop(0.45, "#ffffff75");
  fade.addColorStop(0.75, "#ffffff24");
  fade.addColorStop(1, "#ffffff00");
  c.fillStyle = fade;
  c.fillRect(-150, -120, 300, 360);
  return layer;
}

let reflectionImage: HTMLCanvasElement | undefined;

function reflection(c: Pen, visitor: Visitor, portrait: HTMLImageElement, time: number, w: number, h: number) {
  const strength = smooth(6.08, 6.32, time) * smooth(7.17, 6.71, time);
  if (!visitor || strength <= 0) return;
  const size = Math.min(w, h);
  c.save();
  c.globalAlpha *= strength;
  if (visitor === "paw") {
    // The same paw that waved from the gift reaches over the windowsill.
    c.translate(w * 0.762, h - size * (0.018 + 0.173 * strength));
    c.rotate(-0.2 + 0.18 * Math.sin(9 * (time - 6.3)));
    c.scale(size * 0.009, size * 0.009);
    glow(c, 0, 0, 25, "#d6edff", 0.74);
    boxArt(c, portrait).paw(0, 0, true);
  } else if (portrait.naturalWidth) {
    reflectionImage ??= mirror(portrait);
    c.translate(w * 0.78, h * 0.672 + size * 0.055 * (1 - strength));
    c.rotate(-0.08);
    c.scale(-size * 0.0018, size * 0.0018);
    c.globalCompositeOperation = "screen";
    c.globalAlpha *= 0.72;
    c.drawImage(reflectionImage, -139, -80);
    for (const [x, y] of [
      [-22, 4],
      [21, -5]
    ]) {
      glow(c, x, y, 25, "#73dfff", 0.64);
      star(c, x - 3, y - 4, 4.8, "#f0fdff");
    }
  }
  c.restore();
}

// Draw frost in the local coordinates of the glass. The sizes and angles
// must stay fixed to the frame while the train vibrates.
function frost(c: Pen, w: number, h: number, rim: number, size: number) {
  const rng = random(482);
  for (const side of [-1, 1]) {
    c.save();
    if (side > 0) {
      c.translate(w, 0);
      c.scale(-1, 1);
    }
    c.translate(rim, h - rim);
    c.scale(size / 600, size / 600);
    const glassHeight = ((h - 2 * rim) * 600) / size;
    const breath = c.createRadialGradient(5, 0, 10, 5, 0, 176);
    breath.addColorStop(0, "#b3cce04d");
    breath.addColorStop(1, "#aaccff00");
    c.fillStyle = breath;
    c.fillRect(0, -180, 186, 180);
    for (let i = 0; i < 75; i++) {
      c.save();
      const base = rng() ** 2;
      const length = (6 + 41 * rng() ** 2) * (1 - base * 0.68);
      if (i % 3 === 0) {
        c.translate(38 + base * 181, -2);
        c.rotate(0.82 * rng() - 0.26);
      } else {
        c.translate(2, -37 - base * (glassHeight - 58));
        c.rotate(0.44 + rng() * 1.37);
      }
      c.lineWidth = 0.42 + rng() * 0.67;
      c.strokeStyle = i % 3 ? "#b6d6f44c" : "#d7e9ff70";
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(0, -length);
      for (let j = 0; j < 7; j++) {
        const y = (-length * j) / 8;
        const reach = length * (0.26 - 0.018 * j);
        for (const sign of [-1, 1]) {
          c.moveTo(0, y);
          c.lineTo(reach * sign * (0.39 + 0.45 * rng()), y - reach);
        }
      }
      c.stroke();
      c.restore();
    }
    c.restore();
  }
}

export function windowFrame({ c, w, h, time: t }: Frame, visitor: Visitor, portrait: HTMLImageElement) {
  const leave = smooth(7.54, 8.28, t);
  if (leave === 1) return;
  const size = Math.min(w, h);
  const edge = size * 0.072;
  const rim = edge * (1 - leave * 2.4);
  const round = size * 0.19;
  c.save();
  c.globalAlpha *= smooth(5.96, 6.19, t) * (1 - leave);
  const jolt = Math.max(0, t - 6) % 0.38;
  c.translate(0, size * 0.0017 * (0.27 * Math.sin(26 * t) + Math.exp(-14 * jolt) * Math.sin(59 * jolt)));
  const outline = (d: number) => {
    c.beginPath();
    c.roundRect(rim - d, rim - d, w - 2 * rim + 2 * d, h - 2 * rim + 2 * d, [
      round + d,
      round + d,
      round * 0.45 + d,
      round * 0.45 + d
    ]);
  };
  outline(0);
  c.save();
  c.clip();
  const shadow = c.createRadialGradient(w * 0.5, h * 0.42, size * 0.16, w * 0.5, h * 0.5, Math.hypot(w, h) * 0.5);
  shadow.addColorStop(0, "#0b1b3900");
  shadow.addColorStop(0.68, "#10172f26");
  shadow.addColorStop(1, "#050611f3");
  c.fillStyle = shadow;
  c.fillRect(0, 0, w, h);
  frost(c, w, h, rim, size);
  reflection(c, visitor, portrait, t, w, h);
  // Reflections of the dim lamps on either side of the seat.
  for (const side of [-1, 1]) {
    const x = w * 0.5 + side * (w * 0.5 - size * 0.145);
    const y = size * 0.223 + size * 0.003 * Math.sin(4 * t + side);
    glow(c, x, y, size * 0.14, "#feac63", 0.105);
    c.fillStyle = "#ffc37c0e";
    c.beginPath();
    c.roundRect(x - size * 0.019, y - size * 0.037, size * 0.038, size * 0.074, size * 0.018);
    c.fill();
  }
  c.transform(1, 0, -0.32, 1, 0, 0);
  for (const [x, l] of [
    [0.24, 0.078],
    [0.334, 0.02],
    [0.92, 0.19]
  ]) {
    c.fillStyle = "#ecd7ab08";
    c.fillRect(x * w - t * 0.015 * w, 0, l * w, h);
  }
  c.restore();

  // Recessed walnut frame with two bevels, brass inlay and a numbered plate.
  const wood = c.createLinearGradient(0, 0, 0, h);
  ["#130c0b", "#502115", "#281410", "#100b0b", "#4a1c19", "#5d311b", "#23101b"].forEach((tone, i) =>
    wood.addColorStop(i / 6, tone)
  );
  outline(0);
  c.rect(-1, -1, w + 2, h + 2);
  c.fillStyle = wood;
  c.fill("evenodd");
  c.save();
  c.clip("evenodd");
  const grain = random(813);
  for (let i = 0; i < 98; i++) {
    const d = edge * grain();
    const offset = i % 2 ? d : w - d;
    c.beginPath();
    c.moveTo(offset, 0);
    c.bezierCurveTo(offset + 4, h * 0.3, offset - 3, h * 0.62, offset, h);
    c.lineWidth = 0.25 + grain() * 1.2;
    c.strokeStyle = i % 3 ? "#1007013d" : "#de936120";
    c.stroke();
  }
  c.restore();
  const gold = c.createLinearGradient(0, 0, w, h);
  ["#7b381d", "#cf9453", "#ffe5a0", "#9f4825", "#be7e3f", "#682318"].forEach((tone, i) =>
    gold.addColorStop(i / 5, tone)
  );
  for (const [d, thick, color] of [
    [0, 0.22, "#120d1c"],
    [0.085, 0.07, gold],
    [0.23, 0.16, "#200f16"],
    [0.3, 0.044, gold],
    [0.8, 0.037, gold]
  ] as const) {
    outline(d * edge);
    c.lineWidth = thick * edge;
    c.strokeStyle = color;
    c.stroke();
  }
  for (const side of [-1, 1]) {
    c.save();
    if (side === 1) {
      c.translate(w, 0);
      c.scale(-1, 1);
    }
    for (let i = 0; i < 6; i++) {
      const y = rim + round + (i * (h - rim * 2 - 2 * round)) / 5;
      dot(c, rim - edge * 0.55, y, edge * 0.064, "#391424");
      dot(c, rim - edge * 0.55, y - edge * 0.02, edge * 0.043, "#ffcd7e");
    }
    const x = rim + edge * 0.35,
      y = rim + edge * 0.35;
    glow(c, x, y, edge * 0.67, "#ff9530", 0.55);
    star(c, x, y, edge * 0.38, "#ffdd87");
    line(
      c,
      { x: x + edge * 0.21, y: y - edge * 0.24 },
      { x: x + edge * 1.15, y: y - edge * 0.9 },
      "#f9b24c",
      edge * 0.025
    );
    c.restore();
  }
  c.translate(w / 2, rim * 0.75);
  c.fillStyle = "#211724";
  c.strokeStyle = gold;
  c.lineWidth = edge * 0.067;
  c.beginPath();
  c.roundRect(-edge * 1.23, -edge * 0.41, edge * 2.46, edge * 0.82, edge * 0.18);
  c.fill();
  c.stroke();
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = "#ffe2a1";
  c.font = "bold " + edge * 0.55 + "px Georgia, serif";
  c.fillText(siteConfig.seatNumber, 0, edge * 0.04);
  for (const side of [-1, 1]) star(c, side * edge * 0.82, 0, edge * 0.14, "#f9bf58");
  c.restore();
}
