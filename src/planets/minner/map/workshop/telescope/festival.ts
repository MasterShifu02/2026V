import { glow, mix, smooth, tau } from "../../../../../universe/travel/light";
import { star } from "./constellation";
import { diameter, home } from "./sky";

export const festival = { x: home.x, y: home.y - 108 };
export const festivalDuration = 24.19;
export const stillFestival = 14;

export function festivalScene(center: typeof home, age: number) {
  const attention = smooth(0, 1.15, age) * smooth(festivalDuration, 23.1, age);
  const camera = {
    x: mix(center.x, festival.x, attention),
    y: mix(center.y, festival.y, attention)
  };
  return {
    camera, attention,
    x: diameter / 2 + festival.x - Math.round(camera.x),
    y: diameter / 2 + festival.y - Math.round(camera.y)
  };
}

type Pen = CanvasRenderingContext2D;
type Point = [number, number];
const white = "#fff8fb", gold = "#ffc275", rose = "#ff99ca", lilac = "#c1adff";
// Seconds into the Olomouc recording, shared by the lean and the floating notes.
const vocalPhrases = [[1.86, 4.43], [9.44, 11.31], [13.42, 16.3], [16.84, 20.86]];

function line(c: Pen, color: string, width: number, points: Point[], fill?: string) {
  c.beginPath();
  for (const [x, y] of points) c.lineTo(x + .5, y + .5);
  if (fill) { c.fillStyle = fill; c.fill(); }
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}

function dot(c: Pen, color: string, x: number, y: number, r: number) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fill();
}

function hint(c: Pen, t: number, clarity: number) {
  const trails: Point[][] = [
    [[-60, 4], [-44, -11], [-33, -7], [-24, -23], [-14, -9], [1, -1]],
    [[-9, 15], [8, 19], [27, 14], [46, 3], [55, -14]]
  ];
  for (const [i, trail] of trails.entries()) {
    c.save();
    c.globalAlpha *= clarity * .38;
    line(c, i ? rose : lilac, 1, trail);
    c.restore();
    for (const [j, [x, y]] of trail.entries()) {
      star(c, x, y, j === 3 || j === 0 ? 4 : 2, t + i, i ? rose : lilac);
    }
  }
}

function town(c: Pen, t: number) {
  c.save();
  c.globalAlpha *= .52 * smooth(1.7, 5.5, t) * smooth(22.8, 20.8, t);
  const roofs: Point[] = [[-118, 8], [-106, -12], [-91, -12], [-81, -2], [-65, -25], [-49, -5],
  [-40, -12], [-21, -12], [-9, -1], [9, -16], [28, -8], [40, -21], [55, -10], [66, -10], [80, -24], [98, -5], [112, -10], [121, 5]];
  line(c, lilac, 1, roofs);
  for (const [x, y] of roofs) {
    if (y >= -5) continue;
    star(c, x, y, 2, t, lilac);
    line(c, "#b291de", .7, [[x, y + 3], [x, 25]]);
    for (let i = 0; i < 2; i++) {
      c.fillStyle = gold;
      c.fillRect(x + 4, 6 + 8 * i, 1.8, 3);
    }
  }
  c.translate(81, -22);
  line(c, lilac, 1.2, [[-9, 8], [-9, -14], [-12, -14], [-6, -23], [-7, -31], [0, -51], [7, -31], [6, -23], [12, -14], [9, -14], [9, 8]]);
  line(c, rose, 1, [[-8, -14], [8, -14]]);
  line(c, lilac, .9, [[-6, -29], [6, -29]]);
  dot(c, gold, 0, -6, 3);
  dot(c, "#251e58", 0, -6, 2);
  star(c, 0, -51, 4, t, gold);
  c.restore();

  c.save();
  c.globalAlpha *= smooth(.9, 3, t) * smooth(23.3, 21.6, t);
  const lamps: Point[] = [];
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    const x = Math.round(-110 + 220 * u);
    const y = Math.round(-68 + 21 * Math.sin(Math.PI * u) + u * 10);
    lamps.push([x, y]);
    c.save();
    c.globalAlpha *= smooth(1 + i * .21, 1.65 + i * .21, t);
    glow(c, x, y + 2, 10, i % 4 === 0 ? rose : gold, .7);
    dot(c, i % 4 === 0 ? rose : gold, x, y + 2, 1.45);
    dot(c, white, x, y + 2, .65);
    c.restore();
  }
  line(c, "#f8cbff99", .9, lamps);
  c.restore();
}

function musician(c: Pen, t: number) {
  c.save();
  c.translate(mix(0, -37, smooth(2, 7, t)), 40);
  c.globalAlpha *= smooth(.06, 1.26, t) * smooth(24.1, 22.94, t);
  const vocal = Math.max(...vocalPhrases.map(([a, b]) => smooth(a - .32, a, t) * smooth(b + .35, b, t)));
  const beat = t * tau / 1.03;
  const swing = Math.sin(beat) * 1.25;
  const lean = swing + vocal * 2.7;
  const nod = 1.1 * Math.sin(beat * 2);
  glow(c, -4, -27, 46, "#ac77ff", .36);

  // Feet planted, shoulders leaning towards a fixed microphone.
  line(c, white, 1.7, [[-14, 0], [-10, 0], [-6, -20], [0, -32], [8, -17], [11, 0], [16, 0]]);
  line(c, white, 1.6, [[-7, -28], [lean - 9, -52], [lean - 2, -57], [lean + 7, -52], [7, -27]]);
  star(c, -10, 0, 2, t, lilac);
  star(c, 11, 0, 2, t, lilac);
  c.save();
  c.translate(lean, -64 + nod);
  c.rotate(-.16 + vocal * .3);
  dot(c, white, 0, 0, 7);
  // A tousled fringe and a short dark line for the glasses from the photo.
  line(c, lilac, 1, [[-7, 3], [-9, -3], [-7, -4], [-8, -7], [-3, -7], [-1, -10], [3, -8], [8, -7], [6, -4], [3, -4], [2, 0], [0, -3], [-4, 1], [-5, 5], [-7, 3]], "#211941");
  line(c, "#231b44", 2, [[1, -1], [7, -2]]);
  c.restore();

  // Neck, fret hand and picking hand follow the same guitar angle.
  c.save();
  c.translate(swing, -31 + nod * .5);
  c.rotate(-.36 + .034 * Math.sin(beat));
  line(c, white, 1.8, [[14, -18], [20, -10], [24, 1]]);
  line(c, gold, 3.8, [[0, 0], [34, 0]]);
  line(c, white, .75, [[0, -1], [35, -1]]);
  line(c, gold, 1, [[32, -3], [40, -2], [40, 2], [32, 3]], "#ad5938");
  for (let i = 0; i < 3; i++) {
    for (const y of [-4, 3]) dot(c, white, 34 + i * 2.5, y, .85);
  }
  const fret = 22 + 2 * Math.round(Math.sin(t * 2.8));
  line(c, white, 2.7, [[fret, 2], [fret, -1.7]]);
  const body: Point[] = [[-21, 0], [-20, -6], [-16, -10], [-10, -11], [-3, -8], [3, -9], [8, -7],
  [11, -3], [11, 3], [8, 7], [3, 9], [-3, 8], [-10, 11], [-16, 10], [-20, 6], [-21, 0]];
  glow(c, -5, 0, 25, gold, .5);
  line(c, "#ffdf97", 1.3, body, "#915232");
  dot(c, "#ffc879", -2, 0, 5);
  dot(c, "#1e1634", -2, 0, 4);
  line(c, "#fff4ca", .75, [[-13, 0], [34, 0]]);
  line(c, white, 1.2, [[-13, -3], [-13, 3]]);
  const stroke = Math.sin(beat * 2) + .32 * Math.sin(beat * 4);
  line(c, white, 2.1, [[-2, -21], [-16, -13], [-5 - stroke * 1.6, stroke * 5]]);
  dot(c, white, -5 - stroke * 1.6, stroke * 5, 1.75);
  star(c, -16, -10, 2, t, gold);
  c.restore();

  const micX = 10;
  line(c, "#ddd4ff", 1.2, [[micX, -63], [21, -62], [26, 0], [20, 0]]);
  line(c, lilac, 1.2, [[26, 0], [31, 0]]);
  line(c, white, 2.6, [[micX, -63], [20, -63]]);
  dot(c, white, micX, -63, 2.1);
  // Notes only rise during the sung phrases.
  for (const [a, b] of vocalPhrases) {
    for (let k = a; k < b - .35; k += 1.24) {
      const p = (t - k) / 1.82;
      if (p < 0 || p >= 1) continue;
      c.save();
      c.globalAlpha *= Math.sin(Math.PI * p) * .95;
      c.translate(24 + 26 * p, -65 - 26 * p + Math.sin(p * tau) * 2);
      c.rotate(.18);
      dot(c, rose, 0, 0, 1.7);
      line(c, rose, 1.25, [[1, 0], [1, -7], [5, -5]]);
      c.restore();
    }
  }
  c.restore();
}

function couple(c: Pen, t: number) {
  const approach = smooth(7, 10, t), join = smooth(11, 13.4, t), turn = smooth(16.7, 19.5, t);
  const dance = smooth(9, 12, t) * smooth(21.3, 19.9, t);
  const beat = t * tau / 2.06;
  const raised = Math.sin(Math.PI * turn);
  const swing = 2.2 * Math.sin(beat) * dance;
  const gap = 17 - 4 * join - 3 * turn;
  const clasp: Point = [swing + raised * 6, -18 - raised * 27];
  c.save();
  c.translate(49 + 7 * (1 - approach) + swing, 57);
  c.globalAlpha *= smooth(5.2, 7.8, t) * smooth(22.9, 21.1, t);
  for (const side of [-1, 1]) {
    const girl = side === 1;
    const spin = girl ? turn * tau : 0;
    const x = side * gap + (girl ? Math.sin(spin) * 3 - raised * 4 : raised * 1.5);
    const step = Math.sin(beat * 2 + side) * dance;
    const h = (girl ? 33 : 39) + Math.abs(step) * 1.3;
    const sx = x + swing + (girl ? 2 * Math.sin(spin) : 0);
    const sy = -h + 7;
    const spread = girl ? 4 + raised * 3 : 4;
    const facing = girl ? Math.cos(spin) : 1;
    line(c, white, 1.5, [[x - spread - step, 0], [x - 3, -8], [x, -14], [x + 3, -8], [x + spread + step, 0]]);
    line(c, white, 1.25, [[x - 4, -13], [sx - 4, sy + 3], [sx, sy], [sx + 4, sy + 3], [x + 4, -13], [x - 4, -13]]);
    if (girl) {
      const hair = 11 * Math.cos(spin) + 4 * raised;
      line(c, white, 1, [[sx - 1, -h - 4], [sx + 5, -h - 2], [sx + hair * .6, -h + 6],
      [sx + hair, -h + 10 + step], [sx + hair * .52, -h + 9], [sx + 2, -h + 4]], white);
      line(c, white, 1, [[x - 3, -18], [x - spread - 2, -10], [x + spread + 2, -10], [x + 3, -18]], "#ebddffbb");
    }
    dot(c, white, sx, -h, girl ? 4.7 : 5.2);
    const hand: Point = [mix(x - side * 6, clasp[0], join), mix(-13, clasp[1], join)];
    line(c, white, 1.5, [[sx - side * 3 * facing, sy + 3], [(sx + hand[0]) / 2 - side * 4 * raised * facing, (sy + hand[1]) / 2 + 4 * (1 - raised)], hand]);
    line(c, white, 1.5, [[sx + side * 3 * facing, sy + 3], [x + side * 7 * facing, -17], [x + side * (7 + raised * 8) * facing, -11 - raised * 9]]);
  }
  if (join > 0) star(c, Math.round(clasp[0]), Math.round(clasp[1]), 2, t, rose);
  c.restore();
}

export function drawFestival(c: Pen, scene: ReturnType<typeof festivalScene>, clarity: number, skyTime: number, t: number) {
  const { x, y, attention } = scene;
  if (!t && Math.abs(x - diameter / 2) > diameter / 2 + 76) return;
  c.save();
  c.translate(x, y);
  c.lineJoin = "round";
  c.lineCap = "round";
  if (attention < 1) {
    c.save();
    c.globalAlpha = (1 - attention) * (.4 + .56 * clarity);
    hint(c, skyTime, clarity);
    c.restore();
  }
  if (t > 0) {
    town(c, t);
    musician(c, t);
    couple(c, t);
  }
  c.restore();
}
