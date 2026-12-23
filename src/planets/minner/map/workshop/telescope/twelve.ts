import { glow, mix, random, smooth, tau } from "../../../../../universe/travel/light";
import { star } from "./constellation";
import { diameter, home } from "./sky";

type Pen = CanvasRenderingContext2D;
type Vertex = [number, number];

export const twelve = { x: home.x - 206, y: home.y - 36 };
const start = .52, beat = .62;
const finale = start + 11 * beat;
export const countDuration = finale + 3.5;
export const stillTwelve = finale + 1.8;
export const notes = [330, 415, 494, 554, 494, 659, 554, 494, 415, 494, 554, "reveal"] as const;

export function countAt(age: number) {
  return Math.min(12, Math.max(0, Math.floor((age - start) / beat) + 1));
}

export function countScene(center: typeof home, age: number) {
  const attention = smooth(0, .72, age) * smooth(countDuration, countDuration - .9, age);
  const camera = {
    x: mix(center.x, twelve.x, attention),
    y: mix(center.y, twelve.y, attention)
  };
  return {
    camera, attention,
    x: diameter / 2 + twelve.x - Math.round(camera.x),
    y: diameter / 2 + twelve.y - Math.round(camera.y)
  };
}

// Each numeral is a little chart in its own right. The final 1 and 2 have
// four and eight stars respectively, the same count as the outer circle.
const digits: Vertex[][] = [
  [[-18,-18],[-9,-28],[9,-28],[18,-18],[18,18],[9,28],[-9,28],[-18,18],[-18,-18]],
  [[-14,-15],[3,-28],[3,0],[3,28]],
  [[-18,-16],[-10,-28],[9,-28],[18,-19],[18,-7],[0,9],[-18,28],[18,28]],
  [[-16,-21],[-7,-28],[10,-28],[18,-17],[13,-6],[0,0],[13,4],[18,17],[9,28],[-9,28],[-18,20]],
  [[12,28],[12,-28],[-20,10],[20,10]],
  [[17,-28],[-15,-28],[-17,-2],[6,-5],[18,4],[18,19],[8,28],[-9,28],[-18,20]],
  [[12,-28],[-4,-20],[-17,-3],[-17,17],[-7,28],[8,28],[18,17],[16,3],[4,-4],[-17,1]],
  [[-18,-28],[0,-28],[18,-28],[3,0],[-10,28]],
  [[0,0],[-16,-12],[-14,-23],[0,-28],[14,-23],[16,-12],[0,0],[-18,12],[-15,23],[0,28],[15,23],[18,12],[0,0]],
  [[-10,28],[6,16],[17,-1],[17,-18],[7,-28],[-8,-28],[-18,-17],[-16,-3],[-4,4],[17,-1]]
];

const gold = "#ffc26b", rose = "#ff99be";
const ring = [51, 45, 54, 49, 52, 46, 50, 55, 47, 53, 49, 54].map((radius, i) => {
  const angle = (i - 2) * tau / 12;
  return { radius, dx: Math.cos(angle), dy: Math.sin(angle) };
});

function numeral(c: Pen, n: number, t: number) {
  const final = n === 12;
  const chars = n < 10 ? [n] : [1, n - 10];
  chars.forEach((value, i) => {
    const points = digits[value];
    const offset = n < 10 ? 0 : i === 0 ? -23 : 21;
    const size = final ? 1.15 : 1;
    c.beginPath();
    for (const [x, y] of points) c.lineTo(offset + x * size, y * size);
    c.lineJoin = "round";
    c.strokeStyle = "#ffab6344";
    c.lineWidth = 4;
    c.stroke();
    c.strokeStyle = "#ffe6b7";
    c.lineWidth = final ? 1.6 : 1.25;
    c.stroke();
    for (const [x, y] of points) {
      const r = Math.abs(y) === 28 ? 4 : 2;
      star(c, Math.round(offset + x * size), Math.round(y * size), r + (final ? 1 : 0), t, gold);
    }
  });
}

const rng = random(1212);
const sparks = Array.from({ length: 60 }, (_, i) => {
  const angle = (i + rng() * .7) * tau / 60;
  return {
    dx: Math.cos(angle), dy: Math.sin(angle), reach: 30 + rng() * 48,
    delay: rng() * .15, life: .65 + rng() * .8, color: i % 3 ? gold : rose
  };
});

function burst(c: Pen, elapsed: number) {
  if (elapsed < 0 || elapsed > 1.6) return;
  c.save();
  glow(c, 0, 0, 110, gold, .32 * smooth(.56, 0, elapsed));
  sparks.forEach((s, i) => {
    const p = (elapsed - s.delay) / s.life;
    if (p < 0 || p >= 1) return;
    const r = 51 + s.reach * (1 - (1 - p) ** 3);
    const x = Math.round(s.dx * r), y = Math.round(s.dy * r + 16 * p * p);
    c.globalAlpha = smooth(1, .2, p);
    c.fillStyle = s.color;
    for (let j = 1; j < 5; j++) {
      const d = j * 3 * (1 - p);
      c.fillRect(Math.round(x - s.dx * d), Math.round(y - s.dy * d), 1, 1);
    }
    star(c, x, y, i % 4 ? 1 : 3, elapsed, s.color);
  });
  c.restore();
}

export function drawTwelve(c: Pen, scene: ReturnType<typeof countScene>, clarity: number, t: number, age: number) {
  const { x, y, attention } = scene;
  if (Math.abs(x - diameter / 2) > diameter / 2 + 76) return;
  const n = countAt(age);
  const since = age - (start + (n - 1) * beat);
  const fade = smooth(countDuration - .9, countDuration - 1.45, age);
  c.save();
  c.translate(x, y);
  // The unlit stars settle into clock positions as the lens centers.
  const points = ring.map(({ radius, dx, dy }) => {
    const r = mix(radius, 75, attention);
    return { x: Math.round(dx * r), y: Math.round(dy * r) };
  });
  for (const [i, point] of points.entries()) {
    const last = points[(i + 11) % 12];
    const lit = i < n ? fade : 0;
    c.globalAlpha = .2 * clarity + lit * .45;
    c.strokeStyle = gold;
    c.beginPath();
    c.moveTo(last.x, last.y);
    c.lineTo(point.x, point.y);
    c.stroke();
    c.globalAlpha = Math.min(1, .35 + .47 * clarity + lit * .4);
    const size = i === n - 1 && since < .3 ? 6 : i % 3 === 2 ? 4 : 2;
    star(c, point.x, point.y, size + lit, t, lit || i % 3 ? gold : rose);
  }
  c.globalAlpha = 1;
  burst(c, age - finale);
  if (n) {
    c.globalAlpha = smooth(0, .1, since) * (n === 12 ? fade : smooth(beat, beat - .1, since));
    numeral(c, n, t);
  }
  c.restore();
}
