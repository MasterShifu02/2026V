import { mix, smooth, tau } from "../../../universe/travel/light";
import { spritePainter } from "./sprite";
import { lamps, world } from "./world";

type Pen = CanvasRenderingContext2D;

// The lamp anchors are at the glass. The claws grip the snow just below its peak.
// Arrival and departure times are in active map seconds.
const right = { x: lamps[2][0], y: lamps[2][1] - 31, arrive: 3, leave: 14 };
const left = { x: lamps[1][0] + 1, y: lamps[1][1] - 34, arrive: 16.5, leave: 25.5 };
const house = { x: lamps[0][0] + 1, y: lamps[0][1] - 33, arrive: 28.5, leave: 42.5 };
const stops = [right, left, house];
const gone = house.leave + 2;
const interval = gone + 40;
const paint = spritePainter({
  "#": "#080919", k: "#111324", b: "#202641", v: "#373f68", s: "#6979a3",
  a: "#efa954", w: "#fff6d0"
});

// Separate the head, folded feathers and feet so the feet stay planted as it looks around.
const head = [
  "...#####",
  ".##svvvb#",
  ".#vbbbbkk#",
  "#vbkkk###k#",
  "#bkkkk#wak#vvb#",
  "#bkkkk###k#bbbkk#",
  ".#kkkkkkk######kk#",
  ".#kkkkkkkk#",
  ".##kkkkkb#",
  "...#kkkb#"
];
const lookingDown = [
  "...#####",
  ".##svvvb#",
  ".#vbbbbkk#",
  "#vbkkkkkk#",
  "#bkkkk###k#",
  "#bkkkk#wak#",
  ".#kkkk###kk##",
  ".#kkkkkkkk#vb##",
  "..#kkkkkb##kbbk#",
  "....#bb#...##kkk#",
  ".............####"
];
const breast = [
  ".....#######",
  "...##bbkkkkk#",
  "..#vbkkkkkkkb#",
  ".#bbkkkkkkkkb#",
  ".#kkkkkkkkkkb#",
  "#kkkkkkkkkkkb#",
  "#kkkkkkkkkkb#",
  ".#kkkkkkkkk#",
  "..##kkkkkb#",
  "....######"
];
const folded = [
  "........####",
  "......##svvb#",
  "....##vbbkkk#",
  "...#vbbkkbbk#",
  "..#bbkkbbkk#",
  ".#kkbbkkkb#",
  "#bbkkkbb##",
  ".#kkbb##",
  "..####"
];
const tail = [
  ".......#####",
  "....###bbkk#",
  "..##bbkkk##",
  "##bkkkk##",
  ".#kkk##",
  "..###"
];
const feet = ["..#...#", "..#..#", ".#...#", "###.###"];
const flying = [
  ".............#######",
  ".....########vvbbbbk#",
  ".####vbbbbkkkkkkkkkkk#",
  "#bbkkkkkkkkkkkkkkkkkb#",
  ".##kkkkkkkkkkkkkkkkb#",
  "#######kkkkkkkkkkbb#",
  ".......####kkkbb###",
  "...........#####"
];
const raised = [
  "#",
  ".##..#",
  ".#b#.##",
  "..#b##b#.#",
  "..#kb#vb###",
  "...#kb#vb#b#",
  "....#kb#bbvb#",
  ".....#kkbbbs#",
  ".....#kbkkbv#",
  "......#kbkbv#",
  "......#kkbbv#",
  ".......#kkbb#",
  ".......#kkbv#",
  "........#kkb#",
  "........#kk#",
  ".........##"
];
const swept = [
  "##...##",
  ".###.#b##",
  "..#b##vbb##",
  "##.#bb#vbbs##",
  ".#####bbbbvvb#",
  "...#kkkbbkkbv#",
  "..###kkkbbkbv#",
  ".....###kkkb#",
  "........##kk#",
  "..........##"
];
const level = [
  "######....####",
  ".#bb######vvsb#",
  "..##bbbbbbbbb#",
  ".####kkkkkkk#",
  ".....#######"
];

function wing(c: Pen, beat: number, far: boolean) {
  c.save();
  c.translate(far ? 1 : -2, -10);
  c.scale(far ? -.75 : 1, beat < 0 ? -1 : 1);
  const lift = Math.abs(beat);
  if (lift > .78) paint(c, raised, -11, -15);
  else if (lift > .32) paint(c, swept, -11, -9);
  else paint(c, level, -13, -2);
  c.restore();
}

function perch(c: Pen, age: number, remaining: number, spreading = false) {
  const dip = smooth(0, .09, age) * smooth(.32, .09, age) + smooth(.25, 0, remaining);
  const glance = age % 6.9;
  const look = smooth(1.1, 1.28, glance) * smooth(2.13, 1.9, glance);
  const blink = age % 3.7 > 3.55;
  if (!spreading) {
    c.fillStyle = "#34326e66";
    c.fillRect(-5, 0, 10, 1);
  }
  paint(c, feet, -3, -3);
  c.translate(0, Math.round(2 * dip));
  const flick = age % 5.4;
  paint(c, tail, -14, flick > 2.5 && flick < 2.8 ? -7 : -5);
  paint(c, breast, -7, -13);
  if (!spreading) paint(c, folded, -10, -13);
  c.translate(3 + Math.round(look), -14 + Math.round(2 * look) - Math.round(smooth(.35, .12, remaining)));
  paint(c, look > .5 ? lookingDown : head, -5, -6);
  if (blink) {
    c.fillStyle = "#080919";
    c.fillRect(2, -2, 2, 1);
  }
}

// Reverse the route on alternate visits, keeping the landing and takeoff poses in real time.
export function drawCrow(c: Pen, time: number, reduced: boolean) {
  const elapsed = reduced ? right.arrive + 1 : time % interval;
  if (elapsed >= gone) return;
  const reverse = !reduced && Math.floor(time / interval) % 2 === 1;
  const t = reverse ? gone - elapsed : elapsed;
  const dir = reverse ? 1 : -1;
  const post = stops.find(stop => t >= stop.arrive && t <= stop.leave);
  c.save();
  if (post) {
    c.translate(post.x, post.y);
    c.scale(dir * 2, 2);
    const age = reverse ? post.leave - t : t - post.arrive;
    perch(c, age, post.leave - post.arrive - age);
  } else {
    let x, y, air, anchor;
    if (t < right.arrive || t > house.leave) {
      const east = t < right.arrive;
      anchor = east ? right : house;
      air = east ? right.arrive - t : t - house.leave;
      const p = air / (east ? right.arrive : gone - house.leave);
      x = mix(anchor.x, east ? world.width + 60 : -60, p * (.35 + .65 * p));
      y = anchor.y - (east ? 375 : 205) * p - 35 * Math.sin(tau * p);
      c.globalAlpha *= smooth(1, .76, p);
    } else {
      const platform = t < left.arrive;
      const from = platform ? right : left;
      const to = platform ? left : house;
      const p = (t - from.leave) / (to.arrive - from.leave);
      anchor = p < .5 ? from : to;
      air = Math.min(t - from.leave, to.arrive - t);
      const travel = smooth(0, 1, p);
      x = mix(from.x, to.x, travel);
      y = mix(from.y, to.y, travel) - (platform ? 156 : 92) * Math.sin(Math.PI * p);
    }
    // Flare the wings and slow the descent as the feet reach for the snow.
    const cruise = smooth(.04, .36, air);
    const beat = mix(1, Math.cos(tau * 3.2 * elapsed), cruise);
    c.translate(Math.round(x), Math.round(mix(anchor.y, y, .3 + .7 * cruise) + beat * 3 * cruise));
    c.scale(dir * 2, 2);
    wing(c, beat, true);
    if (air < .16) {
      c.save();
      perch(c, 0, 1, true);
      c.restore();
    } else {
      if (air < .34) paint(c, feet, -3, -6);
      paint(c, flying, -15, -13);
      paint(c, head, 2, -16);
    }
    wing(c, beat, false);
  }
  c.restore();
}
