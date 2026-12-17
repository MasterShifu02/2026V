import { mix, ramp, smooth } from "../../../../universe/travel/light";
import { carry } from "../carrot";
import type { CatSprites } from "../cat";
import { sit } from "../rest";
import { scarfFrame, type Breeze } from "../scarf";
import { drop, jumpPose, takeoff, type Shot } from "./benchScene";

type Pen = CanvasRenderingContext2D;
type Pose = ReturnType<typeof jumpPose>;
const seatedScale = .86;

function shadow(c: Pen, y: number, width: number, strength: number) {
  c.fillStyle = `rgba(6, 11, 38, ${strength})`;
  c.beginPath();
  c.ellipse(0, y, width, 6, 0, 0, Math.PI * 2);
  c.fill();
}

function step(c: Pen, sprites: CatSprites, back: boolean, stride: number, breeze: Breeze) {
  const frame = Math.floor(stride) % 4;
  const lift = Math.round(2 * Math.abs(Math.sin(Math.PI * stride)));
  // Keep the scarf on the same side as the sitting pose.
  if (back) c.scale(-1, 1);
  scarfFrame(c, sprites.walk, frame, back ? 2 : 0, sprites.walk.naturalWidth / 4,
    back ? 92 : 97, back ? -46 : -51, (back ? -86 : -91) - lift, back ? { ...breeze, strength: -breeze.strength } : breeze);
}

// Each leg has its own joint and contact point. Retain the paw markings
// from the walking sheet, including the little pink pads on the way up.
function leg(c: Pen, sprites: CatSprites, x: number, hip: number, paw: number, pads: boolean) {
  c.save();
  c.translate(x, hip);
  const h = Math.max(6, paw - hip);
  c.beginPath();
  c.moveTo(-9, 0);
  c.quadraticCurveTo(-8, h + 2, 0, h);
  c.quadraticCurveTo(9, h + 2, 9, 0);
  c.fillStyle = "#a594b4";
  c.strokeStyle = "#36264a";
  c.lineWidth = 2;
  c.stroke();
  c.fill();
  if (pads) c.drawImage(sprites.walk, 58, 498, 34, 34, -8, h - 15, 16, 16);
  else c.drawImage(sprites.walk, 244, 143, 27, 29, -8, h - 15, 16, 16);
  c.restore();
}

// Work in the same paw-relative coordinates as sit(). Separate the tail
// along the tufts and hinge it at the right haunch as she settles down.
function backPose(c: Pen, sprites: CatSprites, breeze: Breeze, pose: Pose) {
  const { land, crouch, push, tuck, absorb } = pose;
  const sitDown = smooth(.23, .78, land);
  const rest = smooth(.78, 1.13, land);
  const hips = -6 * (1 - sitDown) + 8 * crouch - 6 * push + 4 * absorb;
  const head = 11 * crouch - 10 * push + 10 * absorb + 3 * sitDown - 3 * rest;
  const paws = 8 * push - 11 * tuck * smooth(0, -.09, land);
  const flap = { ...breeze, strength: mix(-.24 - .49 * push - .25 * tuck + .21 * absorb, breeze.strength, sitDown) };

  if (sitDown < 1) {
    // The front paws meet the planks just before the back paws.
    const reach = smooth(-.17, -.075, land) * smooth(.2, .07, land);
    const front = mix(-13, -4 - pose.feet / seatedScale, reach);
    for (const side of [-1, 1]) {
      leg(c, sprites, side * 16, hips - 25, front, false);
      leg(c, sprites, side * 10, hips - 23, paws - 4 * sitDown, push + tuck > .3);
    }
  }

  // The shoulders dip independently of the hindquarters on impact.
  c.save();
  c.translate(0, hips);
  c.beginPath();
  c.moveTo(-32, -50);
  c.lineTo(23, -50);
  c.lineTo(22, -25);
  c.lineTo(10, -17);
  c.lineTo(-5, -5);
  c.lineTo(-32, -4);
  c.clip();
  sit(c, sprites.sit, "north", 0, flap);
  c.restore();

  c.save();
  c.translate(0, head);
  c.beginPath();
  c.rect(-65, -92, 120, 66);
  c.clip();
  sit(c, sprites.sit, "north", 0, flap);
  c.restore();

  c.save();
  c.translate(17, -22 + hips);
  c.rotate(-1.82 * (1 - sitDown) - .58 * crouch + .42 * push + .21 * absorb);
  c.translate(-17, 22);
  c.clip(new Path2D("M16 -22Q23 -26 28 -27Q44 -26 38 -11Q36 2 6 2L-8 0L-6 -10L-1 -15L-3 -15L6 -19Z"));
  sit(c, sprites.sit, "north");
  c.restore();
}

function frontPose(c: Pen, sprites: CatSprites, breeze: Breeze, pose: Pose) {
  const { land, crouch, push, tuck, absorb } = pose;
  const shoulders = 10 * crouch - 5 * push + 8 * tuck + 12 * absorb;
  const reach = smooth(-.18, -.035, land) * Math.min(15, (118 - pose.feet) / seatedScale);
  for (const side of [-1, 1]) {
    leg(c, sprites, side * 15, -32, -6 - 15 * tuck, false);
    leg(c, sprites, side * 9, shoulders - 29, reach - 5 * tuck, false);
  }
  c.save();
  c.translate(0, shoulders);
  c.beginPath();
  c.rect(-60, -100, 120, 86);
  c.clip();
  scarfFrame(c, sprites.walk, 1, 0, sprites.walk.naturalWidth / 4, 97, -51, -91,
    { ...breeze, strength: -.3 - .54 * tuck });
  c.restore();
}

function powder(c: Pen, age: number, down: boolean) {
  if (age <= 0 || age > .57) return;
  c.save();
  c.fillStyle = "#dbecff";
  for (let i = 0; i < 14; i++) {
    const p = ramp(0, .36 + (i % 4) * .07, age);
    const side = i % 2 ? 1 : -1;
    const x = side * (12 + (22 + (i * 13) % 37) * p);
    const y = (down ? 118 : 4) - (27 + (i % 3) * 12) * p + (down ? 55 : 110) * p * p;
    c.globalAlpha = (1 - p) * .84;
    c.fillRect(Math.round(x), Math.round(y), 2 + i % 3, 3);
  }
  c.restore();
}

// Origin is on the bench. The approach and the jump have distinct paw
// anchors so the shadow stays on the ground when Freia leaves the snow.
export function drawBenchCat(c: Pen, sprites: CatSprites, shot: Shot, t: number,
  down: boolean, turned: boolean, seatX: number, breeze: Breeze, carrying: boolean) {
  const jump = t - (down ? drop : takeoff);
  const pose = jumpPose(jump, down);
  const { ground, feet, flight, land } = pose;
  const walk = down ? smooth(1.21, 2.17, t) : 1 - shot.approach;
  const x = seatX + walk * 22;
  const y = feet + 138 * walk;
  c.save();
  c.translate(x, 0);
  const air = Math.sin(flight * Math.PI);
  const onSnow = smooth(28, 90, ground);
  const shade = .37 - .28 * air;
  if (onSnow > 0) shadow(c, 118 + walk * 138, 27 - air * 9, shade * onSnow);
  if (onSnow < 1) shadow(c, 1, 27 - air * 9, shade * (1 - onSnow));
  c.translate(0, y);
  const size = seatedScale + .1 * walk;
  c.scale(size, size);
  const back = !down || (!turned && t < .16);
  if (carrying && back) carry(c, "north", walk > 0);
  if (!down && jump < -.32) step(c, sprites, true, 8 * shot.approach, breeze);
  else if (!down && land < 1.13) backPose(c, sprites, breeze, pose);
  else if (down && turned && t < .29) sit(c, sprites.sit, "south", 0, breeze);
  else if (!down || t < .16) sit(c, sprites.sit, "north", 0, breeze);
  else if (t < .29) sit(c, sprites.sit, "side", 0, breeze);
  else if (land < .28) frontPose(c, sprites, breeze, pose);
  else step(c, sprites, false, 8 * walk, breeze);
  if (carrying && !back) {
    const side = !turned && t < .29;
    const lift = land < .28 ? -10 * pose.crouch + 5 * pose.push - 8 * pose.tuck - 12 * pose.absorb : 0;
    carry(c, side ? "side" : "south", t >= .29, lift);
  }
  c.restore();

  c.save();
  c.translate(seatX, 0);
  powder(c, land, down);
  c.restore();
}
