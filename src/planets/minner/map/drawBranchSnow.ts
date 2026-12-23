import { mix, ramp, smooth } from "../../../universe/travel/light";
import { crownHeight, loosenTime, shakeTime, type SnowDrop } from "./branchSnow";
import { spritePainter } from "./sprite";

type Pen = CanvasRenderingContext2D;
const paint = spritePainter({ b: "#667ac1", s: "#afcaff", l: "#deecff", w: "#fffaff" });
const clump = [
  "....www.....",
  "..wwwwwll...",
  ".wwllwwlll..",
  ".wllllllllw.",
  "lllslllsllls",
  ".ssslsssss..",
  "...bbssbb..."
];
const cap = [
  "......www.........",
  "...wwwwwwwll......",
  "..wwwwllwlllwll...",
  ".wllllllslllllww..",
  "llsslsllllllsllll.",
  "ssbssslsssssllsssl",
  "b..bbssbbbbsssb.bs",
  ".....sb....bsb...b"
];

// Small particles follow the same arcs on every frame, even at 30 fps.
function powder(c: Pen, x: number, y: number, age: number, spread: number, ground = false) {
  if (age < 0 || age > .9) return;
  c.save();
  c.translate(Math.round(x), Math.round(y));
  const t = ramp(0, .65, age);
  for (let i = 0; i < 9; i++) {
    c.globalAlpha = .64 * (1 - t) ** 2;
    c.fillStyle = i % 3 ? "#e4efff" : "#a5c6ff";
    const dx = (i - 4) * (.035 + t * .22) * spread;
    const size = 6 + i % 4 + t * 9;
    c.beginPath();
    c.ellipse(dx, -(i % 4) * 2 - t * 11, size, size * .65, 0, 0, Math.PI * 2);
    c.fill();
  }
  for (let i = 0; i < 26; i++) {
    const p = ramp(0, .48 + .1 * (i % 5), age);
    const dx = (i % 2 ? 1 : -1) * (.12 + i % 9 * .12) * spread * (1 - (1 - p) ** 2);
    const dy = -4 * p * (1 - p) * (9 + i * 13 % 32) + (ground ? 0 : p * p * 72);
    const size = 2 + i % 4;
    c.globalAlpha = 1 - smooth(.4, 1, p);
    c.fillStyle = i % 4 ? "#fffaff" : "#a5c6ff";
    c.fillRect(Math.round(dx), Math.round(dy), size, size);
  }
  c.restore();
}

export function drawBranchSnow(c: Pen, drop: SnowDrop) {
  const { age, tip, ground, groundTime } = drop;
  const reaction = drop.reaction;
  if (reaction !== undefined) {
    // Free snow keeps flying independently of Freia's shake.
    const y = ground.y - crownHeight;
    powder(c, ground.x, y, reaction, 36);
    powder(c, ground.x, y, reaction - shakeTime - .1, 72);
    return;
  }
  if (age >= groundTime) {
    powder(c, ground.x, ground.y, age - groundTime, 59, true);
    return;
  }
  c.save();
  const t = ramp(loosenTime, groundTime, age);
  const x = mix(tip.x, ground.x, smooth(loosenTime, drop.headTime, age));
  const y = mix(tip.y, ground.y, t * t);
  // Loose crystals slip off the branch just before the heavier clump falls.
  for (let i = 0; i < 22; i++) {
    const p = ramp(i * .035, i * .035 + .72, age);
    c.globalAlpha = .95 * (1 - smooth(.5, 1, p)) * ramp(0, .1, p);
    c.fillStyle = i % 3 ? "#f9faff" : "#bbd7ff";
    const dx = (i * 17 % 31 - 15) * (1 + p) + (ground.x - tip.x) * p;
    c.fillRect(Math.round(tip.x + dx), Math.round(tip.y + 92 * p * p), 2 + i % 4, 2 + i % 4);
  }
  c.globalAlpha = smooth(0, .2, age);
  c.translate(Math.round(x + (t ? 0 : 2 * Math.sin(30 * age))), Math.round(y));
  c.scale(3, 3);
  paint(c, clump, -6, -4);
  c.restore();
}

// Called at the paw anchor, after drawing the shadow. Return whether to blink.
export function snowPose(c: Pen, age: number) {
  const shake = ramp(shakeTime, shakeTime + .6, age);
  const wobble = Math.sin(shake * Math.PI * 7) * Math.sin(shake * Math.PI);
  c.rotate(wobble * .17);
  c.scale(1, 1 - .095 * Math.sin(Math.PI * ramp(0, .23, age)) - .04 * Math.abs(wobble));
  return age < .23 || (age > 1.12 && age < 1.28) || (shake > 0 && shake < 1);
}

export function drawSnowCap(c: Pen, age: number) {
  if (age < shakeTime + .1) {
    c.save();
    c.translate(1, -crownHeight + Math.round(3 * smooth(.2, 1.7, age)));
    c.scale(2, 2);
    paint(c, cap, -9, -5);
    c.restore();
  }
  // A beat of stunned silence before the shake.
  for (let i = 0; i < 3; i++) {
    const at = .64 + i * .22;
    if (age < at || age > 1.88) continue;
    const x = 22 + i * 10;
    const y = -96 - Math.round(4 * smooth(at, at + .12, age));
    c.globalAlpha = 1 - smooth(1.65, 1.88, age);
    c.fillStyle = "#22234e";
    c.fillRect(x - 1, y - 1, 7, 7);
    c.fillStyle = "#fff9ed";
    c.fillRect(x, y, 5, 5);
  }
}
