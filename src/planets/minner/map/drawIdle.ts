import { mix, ramp, smooth, tau } from "../../../universe/travel/light";
import type { CatSprites } from "./cat";
import type { IdleAction } from "./freiaIdle";
import { sit, sleepFrames } from "./rest";
import type { Breeze } from "./scarf";

type Pen = CanvasRenderingContext2D;

export function rest(c: Pen, sheet: HTMLImageElement, pose: keyof typeof sleepFrames, breath = 0) {
  const [x, y, w, h, width] = sleepFrames[pose];
  const height = width * h / w + breath;
  c.drawImage(sheet, x, y, w, h, -width / 2, 1 - height, width, height);
}

// The tail slides over the resting paw as the foreleg lifts. The clip
// follows the tufts on the inside edge of the tail in freia-sit.webp.
function liftPaw(c: Pen, sprites: CatSprites, lift: number, x: number, y: number, pads: boolean) {
  if (lift <= 0) return;
  c.save();
  c.translate(-11 * lift, 0);
  c.beginPath();
  c.moveTo(6, -14);
  c.quadraticCurveTo(14, -25, 29, -22);
  c.lineTo(36, -10);
  c.lineTo(26, 4);
  c.lineTo(2, 4);
  c.lineTo(3, -6);
  c.lineTo(5, -8);
  c.lineTo(3, -8);
  c.lineTo(7, -15);
  c.clip();
  sit(c, sprites.sit, "south");
  c.restore();

  // Move the wrist out past the scarf on the way up. The elbow stays
  // tucked against her chest, even when she washes behind her ear.
  const sweep = Math.sin(lift * Math.PI);
  const dx = mix(-8, x - 14, lift) + 16 * sweep;
  const dy = mix(24, y + 28, lift);
  const reach = Math.hypot(dx, dy);
  c.save();
  c.globalAlpha = smooth(0, .22, lift);
  c.translate(14, -28);
  c.rotate(Math.atan2(dx, -dy));
  c.save();
  c.beginPath();
  c.moveTo(-8, 1);
  c.quadraticCurveTo(-8, -reach * .56, -6, -reach);
  c.lineTo(6, -reach);
  c.quadraticCurveTo(8, -reach * .6, 8, -9);
  c.lineTo(9, -11);
  c.quadraticCurveTo(10, 1, 2, 5);
  c.quadraticCurveTo(-3, 7, -8, 1);
  c.strokeStyle = "#392850";
  c.lineWidth = 2;
  c.stroke();
  c.clip();
  c.drawImage(sprites.sit, 162, 185, 48, 42, -10, -reach - 1, 21, reach + 8);
  c.restore();

  // Two real paw poses from the bottom row of freia-roll.webp.
  c.translate(0, -reach);
  c.rotate(pads ? .38 : .14);
  c.scale(.49, .49);
  c.translate(pads ? -100 : -367, pads ? -370 : -418);
  const outline = pads
    ? "M84 371C82 353 113 349 116 371L124 388 118 395 102 398 95 391Z"
    : "M352 422C351 407 374 398 382 414L383 423 380 428 383 440 371 446 359 435Z";
  c.clip(new Path2D(outline));
  c.drawImage(sprites.roll, 0, 0);
  c.restore();
}

function catchFlake(c: Pen, sprites: CatSprites, t: number, breeze?: Breeze) {
  const lift = smooth(1, 1.52, t) * smooth(3.2, 2.48, t);
  const bat = Math.sin(Math.PI * ramp(1.49, 1.97, t));
  const landing = smooth(1.61, 2.67, t);
  c.save();
  c.rotate(.065 * lift);
  sit(c, sprites.sit, t > 2.64 && t < 3.15 ? "happy" : "south", 0, breeze);
  liftPaw(c, sprites, lift, 35 - 6 * bat, -48 - 9 * bat + 15 * landing, true);
  c.restore();

  // One tap sends the flake up in an arc. It lands on her nose.
  if (t > 3.14) return;
  const fall = ramp(0, 1.61, t);
  const arc = ramp(1.61, 2.67, t);
  const x = mix(27 + Math.cos(fall * tau) * 8, 5, landing);
  const y = mix(-136 + 76 * fall, -54, landing) - 31 * 4 * arc * (1 - arc);
  c.save();
  c.globalAlpha = smooth(0, .3, t) * smooth(3.14, 2.76, t);
  c.translate(Math.round(x), Math.round(y));
  c.rotate(t * 1.65);
  const size = .91 - .48 * landing;
  c.scale(size, size);
  c.shadowColor = "#a9eeff";
  c.shadowBlur = 6;
  c.fillStyle = "#f7ffff";
  for (let i = 0; i < 6; i++) {
    c.rotate(tau / 6);
    c.fillRect(-1, -8, 2, 8);
    c.fillRect(-2, -6, 4, 1.5);
  }
  c.restore();
}

function wash(c: Pen, sprites: CatSprites, t: number, breeze?: Breeze) {
  const lift = smooth(.18, .63, t) * smooth(3.55, 3.1, t);
  const beat = Math.max(0, t - .63) % 1.26;
  const rub = smooth(.28, .68, beat) * smooth(1.21, .68, beat);
  c.rotate(.085 * rub * lift);
  sit(c, sprites.sit, lift > .48 ? "happy" : "south", 0, breeze);
  if (lift === 1 && beat < .28) {
    c.fillStyle = "#f78b99";
    c.beginPath();
    c.ellipse(5, -48, 2.4, 3.2 * Math.sin(Math.PI * beat / .28), 0, 0, tau);
    c.fill();
  }
  liftPaw(c, sprites, lift, 7 + 14 * rub, -39 - 20 * rub, false);
}

function sneeze(c: Pen, sprites: CatSprites, t: number, breeze?: Breeze) {
  const inhale = smooth(.25, .86, t) * smooth(1.04, .89, t);
  const puff = ramp(.96, 1.76, t);
  const dip = Math.sin(Math.PI * ramp(.92, 1.27, t));
  c.save();
  c.rotate(-.08 * inhale + .14 * dip);
  c.scale(1, 1 + .07 * inhale - .19 * dip);
  if (inhale > .7) rest(c, sprites.sleep, "yawn");
  else sit(c, sprites.sit, t > .32 && t < 1.56 ? "happy" : "south", 0, breeze);
  c.restore();
  if (!puff || puff === 1) return;
  c.globalAlpha = .58 * (1 - puff);
  c.fillStyle = "#eeffff";
  for (let i = 0; i < 8; i++) {
    c.beginPath();
    c.arc(11 + (44 + i * 5) * puff, -46 + puff * (i * 5 - 9), (3 + i % 4) * (1 + puff), 0, tau);
    c.fill();
  }
}

function nap(c: Pen, sprites: CatSprites, t: number) {
  if (t < .4 || t > 10.67) return sit(c, sprites.sit, "happy");
  if (t < 1.24) return rest(c, sprites.sleep, "yawn", 3 * Math.sin((t - .4) * 3.7));
  if (t < 1.88) return rest(c, sprites.sleep, "chin");
  if (t > 9.84) return rest(c, sprites.sleep, "stretch");
  if (t > 9.16) return rest(c, sprites.sleep, "peek");
  rest(c, sprites.sleep, "curled", Math.sin((t - 1.88) * 2.65) * 2);
}

export function drawIdle(c: Pen, sprites: CatSprites, { kind, age }: IdleAction, breeze?: Breeze) {
  switch (kind) {
    case "flake": return catchFlake(c, sprites, age, breeze);
    case "wash": return wash(c, sprites, age, breeze);
    case "sneeze": return sneeze(c, sprites, age, breeze);
    case "nap": return nap(c, sprites, age);
  }
}
