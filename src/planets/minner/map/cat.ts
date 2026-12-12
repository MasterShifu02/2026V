import { spritePainter } from "./sprite";
import { printSpacing, type Walk } from "./walk";
import type { Direction, Point } from "./world";

export type CatSprites = { sit: HTMLImageElement; walk: HTMLImageElement };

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

export function drawCat(c: Pen, sprites: CatSprites, cat: Walk, time: number, animation: number, rider?: Rider) {
  footprints(c, cat, time, animation > 0);
  const { facing, position } = rider ?? cat;
  const affection = time - cat.lastPet;
  const happy = affection < 1.8;
  const view = facing === "east" || facing === "west" ? "side" : facing;

  c.save();
  c.translate(Math.round(position.x), Math.round(position.y));
  if (rider) c.scale(rider.scale, rider.scale);
  if (happy) {
    c.save();
    const t = animation ? affection : .55;
    c.globalAlpha = Math.max(0, Math.min(1, (1.8 - t) * 2.4));
    c.translate(5 * Math.sin(5 * t), -103 - t * 24);
    const size = 3 + .26 * Math.sin(t * 9);
    c.scale(size, size);
    sprite(c, heart, -5, -5);
    c.restore();
  }
  c.fillStyle = "#1b226157";
  c.beginPath();
  c.ellipse(0, 0, view === "side" ? 35 : 30, 8, 0, 0, Math.PI * 2);
  c.fill();

  if (facing === "west") c.scale(-1, 1);
  if (cat.moving && !rider) {
    // Four steps per cycle. Advance with the paw prints, even when the frame rate drops.
    const step = Math.floor(cat.steps / printSpacing) % 4;
    const { row, size, x, y } = walkingViews[view];
    const cell = sprites.walk.naturalWidth / 4;
    const lift = animation && step % 2 === 0 ? 2 : 0;
    c.drawImage(sprites.walk, step * cell, row * cell, cell, cell, -x, -y - lift, size, size);
  } else {
    const blink = animation % 4.8 > 4.65;
    const pose = view === "south" && (happy || blink) ? "happy" : view;
    const { row, col, size, x, y } = sittingViews[pose];
    const cell = sprites.sit.naturalWidth / 2;
    const hop = happy && animation ? Math.round(Math.abs(Math.sin(affection * 6)) * 4) : 0;
    c.drawImage(sprites.sit, col * cell, row * cell, cell, cell, -x, -y - hop, size, size);
  }
  c.restore();
}
