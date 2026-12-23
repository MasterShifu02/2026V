import { carry } from "./carrot";
import { snowDepth } from "./forest/trail";
import { scarfFrame, type Breeze } from "./scarf";
import { rollFrame } from "./petting";
import { drawSnowCap, snowPose } from "./drawBranchSnow";
import { drawIdle } from "./drawIdle";
import type { IdleAction } from "./freiaIdle";
import { sit } from "./rest";
import { spritePainter } from "./sprite";
import { printSpacing, type Walk } from "./walk";
import type { Direction, Point } from "./world";

export type CatSprites = Record<"sit" | "walk" | "roll" | "sleep", HTMLImageElement>;

const sprite = spritePainter({
  "#": "#090a21", r: "#a41631", R: "#ee332c", o: "#ff7953", w: "#fff0c2"
});

const heart = [
  "..##...##..",
  ".#oo#.#oR#.",
  "#owRo#oRRR#",
  "#oRRRRRRRr#",
  "#RRRRRRRrr#",
  ".#RRRRRrr#.",
  "..#RRRrr#..",
  "...#Rrr#...",
  "....#r#....",
  ".....#....."
];

type Pen = CanvasRenderingContext2D;

export function drawFootprints(c: Pen, cat: Walk, time: number, animate: boolean) {
  for (const print of cat.prints) {
    c.save();
    c.translate(print.x, print.y);
    c.rotate(print.angle);
    c.globalAlpha = Math.min(0.64, (6 + print.time - time) / 5);
    c.fillStyle = "#25417e";
    c.fillRect(-5, -4, 6, 8);
    c.fillRect(2, -6, 3, 3);
    c.fillRect(4, -1.5, 3, 3);
    c.fillRect(2, 3, 3, 3);
    const t = (time - print.time) / .42;
    if (animate && t < 1) {
      c.fillStyle = "#f5fdff";
      c.globalAlpha = 1 - t;
      for (const side of [-1, 1]) {
        c.fillRect(-18 * t, side * (8 + 9 * t), 5, 5);
        c.fillRect(-31 * t, side * (10 + 18 * t), 3, 3);
      }
    }
    c.restore();
  }
}

type Rider = { position: Point; facing: Direction; scale: number };

// Each square is drawn at 'size' world pixels. The paw anchor (x, y) stays
// fixed on the ground as Freia turns, sits down or gets onto the train.
const walkingViews = {
  south: { row: 0, size: 97, x: 51, y: 91 },
  side:  { row: 1, size: 99, x: 51, y: 84 },
  north: { row: 2, size: 92, x: 46, y: 86 }
};

// Cut between the tufts of fur, not straight through the middle kitten's ear.
// The snow line in each row is measured from the top of the 171 px cell.
const rollEdges = [0, 250, 505, 768];
const rollGround = [158, 147, 154];

function drawRoll(c: Pen, sheet: HTMLImageElement, frame: number) {
  const row = Math.floor(frame / 3);
  const col = frame % 3;
  const x = rollEdges[col];
  const width = rollEdges[col + 1] - x;
  const height = sheet.naturalHeight / 3;
  const scale = .44;
  c.drawImage(sheet, x, row * height, width, height,
    Math.round(-width * scale / 2), -Math.round(rollGround[row] * scale),
    Math.round(width * scale), Math.round(height * scale));
}

export function drawHeart(c: Pen, t: number, rolling = false) {
  c.save();
  c.globalAlpha = Math.max(0, Math.min(1, (1.8 - t) * 2.4));
  c.translate((rolling ? -18 : 0) + 5 * Math.sin(5 * t), (rolling ? -85 : -103) - t * 24);
  const size = 3 + .26 * Math.sin(t * 9);
  c.scale(size, size);
  sprite(c, heart, -5, -5);
  c.restore();
}

// The paws, tail and scarf keep their walking cadence while Freia
// listens. Turn just the head, pivoting at the knot of the scarf.
function listenLeft(c: Pen, walk: HTMLImageElement, step: number, cell: number, lift: number, north: boolean,
  breeze: Breeze | undefined, age: number) {
  c.save();
  c.translate(0, -lift);
  if (north) {
    c.clip(new Path2D("M-60 -35L0 -38L60 -35V10H-60Z"));
    scarfFrame(c, walk, step, 2, cell, 92, -46, -86, breeze);
  } else {
    // The cheek normally covers half of the tail. Use the full tuft
    // from the profile frame behind the turned head instead.
    c.save();
    c.translate(37, -91);
    c.scale(-.44, .55);
    c.clip(new Path2D("M0 11H75L82 35L72 78L60 99L32 114L0 85Z"));
    c.drawImage(walk, 0, cell, cell, cell, 0, 0, 180, 180);
    c.restore();
    c.clip(new Path2D("M-60 -38L0 -34L23 -44L32 -36L60 -36V10H-60Z"));
    scarfFrame(c, walk, step, 0, cell, 97, -51, -91, breeze);
  }
  c.restore();

  // Profile in the first side-facing frame. The ear tips lift briefly
  // before the head settles toward the source of the sound.
  c.save();
  c.translate(-5, -35 - lift);
  c.scale(-.62, .62);
  c.rotate(-.09 + .13 * Math.sin(age * 4));
  c.translate(-122, -102);
  const twitch = Math.max(0, 1 - Math.abs(age - .37) / .17);
  c.clip(new Path2D("M83 85L92 74L84 67L97 54L108 23L119 17H148L178 66L176 97L150 106L117 98L102 94Z"));
  c.drawImage(walk, 0, cell, cell, cell, 0, -5 * twitch, cell, 180 + 9 * twitch);
  c.restore();
}

const paw = spritePainter({ "#": "#180f27", s: "#847197", f: "#cfc1dd", w: "#fff5ec" });
const foreleg = [
  "......####...",
  "...###wwww##.",
  ".ffwwwwwwwwf#",
  "fffwwfffffwf#",
  "sfffffff#ff#.",
  "#ssssff#ff#..",
  ".#########..."
];

type CatPose = { pushing?: number; carrying?: boolean; swat?: number; watching?: number; listen?: number; rider?: Rider; snowAge?: number; idle?: IdleAction; wind?: number; standing?: boolean; shore?: number; blink?: boolean };

export function drawCat(c: Pen, sprites: CatSprites, cat: Walk, time: number, animation: number, pose: CatPose = {}) {
  const { rider, snowAge, idle, wind, standing, shore = 0 } = pose;
  const { facing, position } = rider ?? cat;
  const affection = time - (cat.petting?.last ?? -Infinity);
  const roll = rollFrame(cat.petting, time, animation > 0);
  const happy = affection < 1.8;
  const view = facing === "east" || facing === "west" ? "side" : facing;

  c.save();
  c.translate(Math.round(position.x), Math.round(position.y));
  if (shore) c.scale(1 - .14 * shore, 1 - .14 * shore);
  if (rider) c.scale(rider.scale, rider.scale);
  if (happy) drawHeart(c, animation ? affection : .55, roll !== undefined);
  c.fillStyle = "#1b226157";
  c.beginPath();
  const shadow = roll !== undefined ? 47 : idle?.kind === "nap" ? 40 : view === "side" ? 35 : 30;
  c.ellipse(0, 0, shadow, 8, 0, 0, Math.PI * 2);
  c.fill();

  const breeze = wind && animation ? { strength: facing === "west" ? -wind : wind, time: animation, fur: sprites.sit } : undefined;
  if (facing === "west") c.scale(-1, 1);
  if (roll !== undefined) {
    drawRoll(c, sprites.roll, roll);
  } else if (pose.swat !== undefined) {
    const age = pose.swat;
    const reach = Math.max(0, 1 - Math.abs(age - .36) / .15);
    const lift = Math.sin(Math.PI * Math.min(1, age / .36));
    const cell = sprites.walk.naturalWidth / 4;
    const step = age < .12 ? 1 : age < .26 ? 2 : age < .45 ? 3 : 0;
    c.translate(Math.round(6 * reach), 0);
    scarfFrame(c, sprites.walk, step, 1, cell, 99, -51, -84);
    if (age > .12 && age < .51) {
      c.translate(Math.round(12 + 9 * reach), Math.round(-14 - 12 * lift - 7 * reach));
      c.scale(2, 2);
      paw(c, foreleg, 0, 0);
    }
  } else if ((standing || cat.moving) && !rider) {
    // Four steps per cycle. Advance with the paw prints, even when the frame rate drops.
    const push = pose.pushing ?? 0;
    const step = standing ? 1 : Math.floor(cat.steps / printSpacing) % 4;
    if (push) {
      // Keep the hind paws planted, lowering the shoulders into the snow.
      if (view === "side") c.transform(1, 0, -.085 * push, 1 - .13 * push, 0, 0);
      else c.scale(1, 1 - .08 * push);
    }
    const { row, size, x, y } = walkingViews[view];
    const cell = sprites.walk.naturalWidth / 4;
    const depth = snowDepth(position) * (1 - shore);
    if (depth > 0) {
      c.beginPath();
      c.rect(-90, -130, 180, 132);
      c.clip();
      c.translate(0, Math.round(9 * depth));
    }
    const lift = animation && step % 2 === 0 ? Math.round((2 + 4 * depth) * (1 - push)) : 0;
    if (pose.carrying && view === "north") carry(c, view, true, lift);
    if (!pose.carrying && view !== "side" && pose.listen !== undefined && pose.listen > .18 && pose.listen < 1.1) {
      listenLeft(c, sprites.walk, step, cell, lift, view === "north", breeze, pose.listen);
    } else {
      scarfFrame(c, sprites.walk, step, row, cell, size, -x, -y - lift, breeze);
    }
    if (pose.carrying && view !== "north") carry(c, view, true, lift);
  } else if (idle && !pose.carrying) {
    drawIdle(c, sprites, idle, breeze);
  } else {
    const blink = pose.blink ?? (snowAge === undefined ? animation % 4.8 > 4.65 : snowPose(c, snowAge));
    const sitting = view === "south" && (happy || blink) ? "happy" : view;
    const hop = happy && animation ? Math.round(Math.abs(Math.sin(affection * 6)) * 4) : 0;
    if (pose.carrying && view === "north") carry(c, view, false, hop);
    if (!pose.carrying && pose.watching !== undefined && !happy) watchLake(c, sprites.sit, pose.watching, breeze);
    else sit(c, sprites.sit, sitting, hop, breeze);
    if (pose.carrying && view !== "north") carry(c, view, false, hop);
    if (snowAge !== undefined) drawSnowCap(c, snowAge);
  }
  c.restore();
}

// Hold the scarf, paws and tail still on the bench. Only the head
// above the collar follows the visitor, then turns to blink at Ani.
function watchLake(c: Pen, sheet: HTMLImageElement, t: number, breeze?: Breeze) {
  const left = t > .65 && t < 1.95;
  const right = t > 4.62 && t < 6.22;
  const blink = (t > 6.47 && t < 6.62) || (t > 6.88 && t < 7.03);
  if (!left && !right && (t < 6.22 || t > 7.5)) {
    sit(c, sheet, "north", 0, breeze);
    return;
  }
  c.save();
  c.beginPath();
  c.rect(-65, -41, 130, 55);
  c.clip();
  sit(c, sheet, "north", 0, breeze);
  c.restore();
  c.save();
  if (left) c.scale(-1, 1);
  if (left || right) {
    // Exclude the tip of the upright tail from the profile cell.
    c.drawImage(sheet, 78, 256, 148, 132, -25, -88, 53, 48);
  } else {
    c.drawImage(sheet, blink ? 256 : 0, 0, 256, 126, -48, -87, 95, 47);
  }
  c.restore();
}
