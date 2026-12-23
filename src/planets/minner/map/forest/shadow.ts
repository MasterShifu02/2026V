import { smooth } from "../../../../universe/travel/light";
import type { ShadowKind } from "./forestPass";

const front = [
  ".....r.......",
  ".....rh......",
  ".....rhh.....",
  "...rrhmmhr...",
  "..rhhmmmmmr..",
  ".rhmmmmmmmmr.",
  "rhmmmmmmmmmbr",
  "rmmwwmmmwwmbr",
  "rbmwimmmwimbr",
  "rbbmmmmmmmbbr",
  ".rbbmiwimbbr.",
  "..rbbbbbbbr..",
  "..rmbbbbbmr..",
  "..rbmbbbmbr..",
  "...rbbbbbr...",
  "....rrrrr....",
];

const profile = [
  "......r......",
  ".....hr......",
  ".....hmr.....",
  "...rhhmmrr...",
  "..rhhmmmmmr..",
  ".rhmmmmmmmmr.",
  "rhmmmmmmmmmmr",
  "rmmmmmmmmwwmr",
  "rbmmmmmmmwimr",
  "rbbmmmmmmmmb.",
  ".rbbmmmmmiw..",
  "..rbbmmmmbr..",
  "...rbmbbbbr..",
  "...rbmmbbbbr.",
  "....rbbbbrr..",
  ".....rrrr....",
];

const ink: Record<string, string> = {
  r: "#090e1d", b: "#101727", m: "#192233", h: "#303e53",
  w: "#e3f5ff", i: "#97b8ca",
};

// Coordinates are in the half-resolution clearing, anchored at the feet.
export function drawShadow(c: CanvasRenderingContext2D, kind: ShadowKind, p: number, returning: boolean) {
  const across = kind === "crossing";
  const x = across ? 48 + 252 * p : 55 + 40 * smooth(0, .38, p) - 51 * smooth(.52, 1, p);
  // On the way home the camera moves toward the bend. Keep the shadow
  // in the far half of the frame as Freia approaches.
  const y = returning ? (across ? 151 - 47 * p : 144 + 18 * p)
    : (across ? 93 + 65 * p : 83 + 82 * p);
  const phase = p * Math.PI * (across ? 12 : 6);
  const stride = Math.sin(phase);
  const lift = Math.cos(phase);
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.scale(3, 3);
  c.fillStyle = "rgba(7,14,36,.38)";
  c.beginPath();
  c.ellipse(0, 0, 6, 1.6, 0, 0, Math.PI * 2);
  c.fill();
  for (const side of [-1, 1]) {
    const foot = Math.round(side * (across ? 2.6 * stride : 2));
    const up = Math.round(Math.max(0, side * lift) * 2);
    c.fillStyle = side < 0 ? ink.r : ink.b;
    c.fillRect(foot - 1, -5, 2, 5 - up);
    c.fillRect(foot - 1, -1 - up, 3, 1);
  }
  c.translate(-6, -19 - Math.round(Math.abs(lift)));
  const pose = across ? profile : front;
  pose.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      if (row[i] === ".") continue;
      c.fillStyle = ink[row[i]];
      c.fillRect(i, j, 1, 1);
    }
  });
  if (across) {
    c.fillStyle = ink.b;
    c.fillRect(5 - Math.round(2 * stride), 12, 2, 3);
  }
  c.restore();
}
