import type { Pen } from "../../../../../universe/travel/journey";
import { smooth, tau } from "../../../../../universe/travel/light";
import { rail, rect, oval, pine, ember } from "./art";
import { originX, treeX, treeY, timeAt, treeLight, powerAt } from "./terrain";

// Travel two laps with a gentle start and stop, then wait beside the platform.
const parked = Math.acos((originX - rail.x) / rail.w);

export function trainAngle(t: number) {
  const u = Math.max(0, Math.min(1, (t - 2.35) / 15.5)), ramp = .12;
  const phase = u < ramp ? u * u / (2 * ramp) : u > 1 - ramp ? 1 - ramp - (1 - u) ** 2 / (2 * ramp) : u - ramp / 2;
  return parked + 2 * tau * phase / (1 - ramp);
}

function drawCoach(p: Pen, angle: number, index: number, run: number, t: number) {
  const a = angle - index * .395, dx = -Math.sin(a), dy = Math.cos(a) * rail.h / rail.w;
  const x = rail.x + rail.w * Math.cos(a), y = rail.y + rail.h * Math.sin(a);
  const loc = index === 0, len = loc ? 5 : 4, width = 2.15;
  const lit = run > .09;
  const size = .94 + .08 * Math.sin(a);
  const ink = "#111636", trim = lit ? "#ffd66a" : "#90646a";
  const body = lit ? (index === 2 ? "#098463" : "#d72d26") : (index === 2 ? "#184962" : "#75293b");
  const pane = "rgb(" + Math.round(21 + 234 * run) + "," + Math.round(23 + 211 * run) + "," + Math.round(54 + 80 * run) + ")";
  const point = (d: number, v: number, h: number): [number, number] => [x + dx * d + Math.cos(a) * v, y + dy * d + Math.sin(a) * v * rail.h / rail.w - h * size];
  const nearV = Math.sign(Math.sin(a)) * width;
  const nearD = Math.sign(Math.cos(a)) * len;

  function face(col: string, corners: [number, number, number][]) {
    p.fillStyle = col;
    p.beginPath();
    for (const q of corners) p.lineTo(...point(...q));
    p.closePath();
    p.fill();
  }

  function side(d: number, e: number, lo: number, hi: number, col: string) {
    face(col, [[d, nearV, lo], [d, nearV, hi], [e, nearV, hi], [e, nearV, lo]]);
  }

  function end(d: number, lo: number, hi: number, col: string) {
    face(col, [[d, -width, lo], [d, width, lo], [d, width, hi], [d, -width, hi]]);
  }

  function roof(d: number, e: number, h: number, col: string) {
    face(col, [[d, width, h], [d, -width, h], [e, -width, h], [e, width, h]]);
  }
  p.save();
  p.translate(x, y);
  p.rotate(Math.atan2(dy, dx));
  oval(p, 0, .45, len + .64, 1.55, "#16144075");
  p.restore();
  end(nearD, .55, 4.9, ink);
  side(-len, len, .5, 5, ink);
  roof(-len, len, 5, ink);
  side(-len + .3, len - .3, 1.6, 4.5, body);
  side(-len + .3, len - .3, 1.3, 1.94, trim);
  for (const d of [-len + .95, len - .95]) {
    const [u, v] = point(d, nearV, .6);
    oval(p, u, v, 1.05, 1.03, ink);
    oval(p, u, v, .49, .49, trim);
  }
  if (!loc) {
    for (const d of [-3.2, -.6, 1.85])
      side(d, d + 1.55, 2.4, 4.14, pane);
    roof(-len, len, 5.35, lit ? "#475474" : "#7a91c0");
    roof(-len + .4, len - .4, 5.72, lit ? "#fff0b5" : "#bfd8ff");
  } else {
    side(-1, len, 2.05, 4.74, "#232345");
    for (const d of [0, 3])
      side(d, d + .54, 2.05, 4.74, trim);
    if (nearD > 0)
      end(len, 1, 4.9, ink);
    else
      end(-len, 1.6, 6.5, "#651729");
    side(-5, -.7, 2.2, 6.7, body);
    side(-4, -1.65, 3.35, 5.8, pane);
    roof(-5.3, -.45, 6.8, ink);
    roof(-5.2, -.43, 7.27, lit ? "#ffb528" : "#7e94ba");
    const [u, v] = point(3, 0, 5);
    p.fillStyle = ink;
    p.fillRect(u - .94, v - 2.6, 1.88, 3);
    p.fillRect(u - 1.63, v - 3.1, 3.26, 1.04);
    p.fillStyle = trim;
    p.fillRect(u - 1.4, v - 2.2, 2.8, .6);
    if (run > .02 && t < 18.7) {
      p.save();
      for (let n = 0; n < 7; n++) {
        const life = (t * .92 + n / 7) % 1;
        p.globalAlpha = run * .82 * (1 - life) * smooth(18.7, 17.68, t);
        const w = 1.27 + life * 2.6;
        p.fillStyle = "#fffae6";
        p.fillRect(u - w * .5 - 5 * life * dx + Math.sin(t * 3 + life * 4), v - 4 - life * 10, w, w);
      }
      p.restore();
    }

    const [hx, hy] = point(len, 0, 3.3);
    ember(p, hx, hy, 5.1, run * .93);
  }
}

export function railway(p: Pen, t: number, power: number, season: number) {
  const run = smooth(1.25, 1.92, t) * smooth(30.5, 29.7, t);
  const angle = trainAngle(t);
  const cars = [0, 1, 2].sort((i, j) => Math.sin(angle - i * .395) - Math.sin(angle - j * .395));
  for (const i of cars)
    if (Math.sin(angle - i * .395) < 0) drawCoach(p, angle, i, run, t);
  const life = smooth(-.02, .1, season - timeAt(treeX, treeY));
  const light = powerAt(power, treeLight);
  oval(p, treeX + 1, treeY, 7.2, 1.36, "#17397966");
  for (const spring of [false, true]) {
    p.save();
    p.globalAlpha = spring ? life : 1;
    pine(p, treeX, treeY, 13, spring, .15);
    p.restore();
  }
  ember(p, treeX, treeY - 13, 4, light);
  for (const [i, j] of [[-1, -9], [2, -7], [-3, -5], [0, -4], [3, -3]]) {
    p.save();
    p.globalAlpha = light;
    rect(p, treeX + i, treeY + j, 1, 1, "#ffde68");
    p.restore();
  }
  for (const i of cars)
    if (Math.sin(angle - i * .395) >= 0) drawCoach(p, angle, i, run, t);
}
