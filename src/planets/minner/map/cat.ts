import { rollFrame } from "./petting";
import { drawSnowCap, snowPose } from "./drawBranchSnow";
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

function footprints(c: Pen, cat: Walk, time: number, animate: boolean) {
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
const sittingViews = {
  south: { row: 0, col: 0, size: 95, x: 48, y: 87 },
  happy: { row: 0, col: 1, size: 95, x: 48, y: 87 },
  side:  { row: 1, col: 0, size: 91, x: 45, y: 87 },
  north: { row: 1, col: 1, size: 91, x: 48, y: 87 }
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

export function drawCat(c: Pen, sprites: CatSprites, cat: Walk, time: number, animation: number, rider?: Rider, snowAge?: number) {
  footprints(c, cat, time, animation > 0);
  const { facing, position } = rider ?? cat;
  const affection = time - (cat.petting?.last ?? -Infinity);
  const roll = rollFrame(cat.petting, time, animation > 0);
  const happy = affection < 1.8;
  const view = facing === "east" || facing === "west" ? "side" : facing;

  c.save();
  c.translate(Math.round(position.x), Math.round(position.y));
  if (rider) c.scale(rider.scale, rider.scale);
  if (happy) drawHeart(c, animation ? affection : .55, roll !== undefined);
  c.fillStyle = "#1b226157";
  c.beginPath();
  const shadow = roll !== undefined ? 47 : view === "side" ? 35 : 30;
  c.ellipse(0, 0, shadow, 8, 0, 0, Math.PI * 2);
  c.fill();

  if (facing === "west") c.scale(-1, 1);
  if (roll !== undefined) {
    drawRoll(c, sprites.roll, roll);
  } else if (cat.moving && !rider) {
    // Four steps per cycle. Advance with the paw prints, even when the frame rate drops.
    const step = Math.floor(cat.steps / printSpacing) % 4;
    const { row, size, x, y } = walkingViews[view];
    const cell = sprites.walk.naturalWidth / 4;
    const lift = animation && step % 2 === 0 ? 2 : 0;
    c.drawImage(sprites.walk, step * cell, row * cell, cell, cell, -x, -y - lift, size, size);
  } else {
    const blink = snowAge === undefined ? animation % 4.8 > 4.65 : snowPose(c, snowAge);
    const pose = view === "south" && (happy || blink) ? "happy" : view;
    const { row, col, size, x, y } = sittingViews[pose];
    const cell = sprites.sit.naturalWidth / 2;
    const hop = happy && animation ? Math.round(Math.abs(Math.sin(affection * 6)) * 4) : 0;
    c.drawImage(sprites.sit, col * cell, row * cell, cell, cell, -x, -y - hop, size, size);
    if (snowAge !== undefined) drawSnowCap(c, snowAge);
  }
  c.restore();
}
