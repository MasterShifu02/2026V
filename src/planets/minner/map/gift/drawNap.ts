import type { CatSprites } from "../cat";
import { bed, start } from "../world";
import type { GiftScene, Pose } from "./useGift";

type Pen = CanvasRenderingContext2D;

// Bounds in freia-sleep.webp and the amount of fur hanging over the rim.
const frames = {
  curled:  [16, 31, 233, 195, 84, 12],
  belly:   [270, 6, 220, 234, 74, 17],
  chin:    [513, 57, 250, 154, 94, 10],
  peek:    [17, 285, 233, 199, 84, 12],
  yawn:    [262, 260, 213, 235, 73, 9],
  stretch: [512, 250, 247, 244, 86, 18]
};

function rest(c: Pen, sprites: CatSprites, pose: Pose | keyof typeof frames, t: number) {
  const breath = t ? Math.sin(t * 2.7) : 0;
  const twitch = t && t % 5 < .34 ? Math.sin((t % 5) * 18) : 0;
  c.save();
  c.translate(0, -51);
  if (pose === "ears") {
    c.beginPath();
    c.rect(-43, -40, 86, 40);
    c.clip();
    c.rotate(.052 * twitch);
    c.drawImage(sprites.sit, 256, 256, 256, 256, -47, -26 + 2 * breath, 94, 94);
  } else {
    const [x, y, w, h, width, overhang] = frames[pose];
    const height = width * h / w + 1.6 * breath;
    c.rotate(.022 * twitch);
    c.drawImage(sprites.sleep, x, y, w, h, -width / 2, overhang - height, width, height);
  }
  c.restore();
}

function snores(c: Pen, time: number, low: boolean) {
  c.save();
  c.textAlign = "center";
  c.fillStyle = "#fff7d7";
  c.strokeStyle = "#28305c";
  c.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    const p = (time / 3 + i / 3) % 1;
    const x = 34 + p * 28 + Math.sin(p * Math.PI * 2) * 4;
    const y = (low ? -73 : -96) - p * 58;
    c.globalAlpha = Math.sin(p * Math.PI);
    c.font = "bold " + (13 + 9 * p) + "px Georgia,serif";
    c.strokeText("z", x, y);
    c.fillText("z", x, y);
  }
  c.restore();
}

// Move between the rim and the path. Facing and paw positions follow the jump.
function jump(c: Pen, sprites: CatSprites, progress: number, out: boolean) {
  const p = out ? progress : 1 - progress;
  const cell = sprites.walk.naturalWidth / 4;
  c.save();
  c.translate((start.x - bed.x) * p, -44 * (1 - p) - 64 * 4 * p * (1 - p));
  if (!out) c.scale(-1, 1);
  const frame = progress < .15 ? 0 : progress < .72 ? 1 : 2;
  c.drawImage(sprites.walk, frame * cell, cell, cell, cell, -51, -84, 99, 99);
  c.restore();
}

function turn(c: Pen, sprites: CatSprites, progress: number) {
  const angle = progress * 4 * Math.PI;
  const facing = Math.floor(progress * 8) % 4;
  const row = facing === 3 ? 0 : facing === 1 ? 2 : 1;
  const cell = sprites.walk.naturalWidth / 4;
  c.save();
  c.beginPath();
  c.rect(-47, -157, 94, 107);
  c.clip();
  c.translate(-8 * Math.sin(angle), -38 + 4 * Math.cos(angle));
  if (facing === 0) c.scale(-1, 1);
  c.drawImage(sprites.walk, Math.floor(progress * 16) % 4 * cell, row * cell, cell, cell, -42, -74, 84, 84);
  c.restore();
}

export function drawNap(c: Pen, sprites: CatSprites, gift: GiftScene, age: number, t: number) {
  const { phase, pose, taps } = gift;
  c.save();
  c.translate(bed.x, bed.y);
  if (phase === "settling" && t && age < .53) {
    jump(c, sprites, age / .53, false);
  } else if (phase === "settling" && t && age < 1.48) {
    turn(c, sprites, (age - .53) / .95);
  } else if (phase === "waking") {
    if (age < .52) rest(c, sprites, "stretch", t);
    else if (age < 1.06) jump(c, sprites, (age - .52) / .54, true);
    else {
      c.translate(start.x - bed.x, 0);
      c.drawImage(sprites.sit, age < 1.32 ? 256 : 0, 0, 256, 256, -48, -87, 95, 95);
    }
  } else if (phase === "sleeping" && taps && age < 1.25) {
    rest(c, sprites, age < .55 || !t ? "peek" : "yawn", t);
  } else {
    rest(c, sprites, pose, t);
    snores(c, t, pose === "ears");
  }
  c.restore();
}
