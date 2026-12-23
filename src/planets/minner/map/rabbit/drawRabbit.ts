import { smooth } from "../../../../universe/travel/light";
import { drawHeart } from "../cat";
import type { Point } from "../world";
import type { GameSave } from "../../../../shared/storage/schema";
import { drawCarrot } from "../carrot";
import { biteInterval, bites, feedingSpot, rabbitScale, type SnowRabbit } from "./rabbit";

type Pen = CanvasRenderingContext2D;
type Paint = string | CanvasGradient;
const ink = "#282344";
const snow = "#fffaf1";
const paths = new Map<string, Path2D>();

// Cache the outlines, but pose each ear, paw, scarf and tail independently.
function shape(d: string) {
  let path = paths.get(d);
  if (!path) {
    path = new Path2D(d);
    paths.set(d, path);
  }
  return path;
}

export function rabbit(c: Pen, bunny: Pick<SnowRabbit, "phase" | "age" | "greeting" | "flight">, t: number) {
  const { phase, age, greeting } = bunny;
  const jump = t ? bunny.flight : 0;
  const listen = (phase === "hungry" && age < 1.65) || phase === "listen" || phase === "peek";
  const beat = listen ? age % 1.25 : t % 4.7;
  const twitch = t && beat < .36 ? Math.sin(beat * 17) : 0;
  const scrub = phase === "wash" && t ? smooth(0, .4, age) * smooth(0, .4, 2.5 - age) : 0;
  const rub = scrub * (.5 + .5 * Math.sin(10 * age));
  const blink = phase === "friends" || scrub > .4 || t % 3.6 > 3.46;
  const sniff = phase === "sniff" && t ? Math.sin(15 * age) : 0;
  const nibble = phase === "eat" ? (t ? .85 + .15 * Math.cos(age * Math.PI * 2 / biteInterval) : .9) : 0;
  const stretch = greeting ? 1 : listen ? .48 : 0;

  function paint(path: Path2D, color: Paint, outline = 0) {
    c.fillStyle = color;
    c.fill(path);
    if (outline) {
      c.strokeStyle = ink;
      c.lineWidth = outline;
      c.stroke(path);
    }
  }
  function oval(x: number, y: number, w: number, h: number, color: Paint, line = 0, tilt = 0) {
    const p = new Path2D();
    p.ellipse(x, y, w, h, tilt, 0, Math.PI * 2);
    paint(p, color, line);
  }
  function fur(y: number, r: number) {
    const g = c.createRadialGradient(-6, y - r * .45, 2, -4, y, r);
    g.addColorStop(0, "#fffffc");
    g.addColorStop(.49, "#fcf4f3");
    g.addColorStop(.73, "#e3def0");
    g.addColorStop(1, "#8493c3");
    return g;
  }

  // Kick back in flight, tuck the hind feet under the haunches on landing.
  const back = 6 * jump;
  oval(24 + back, -13 - jump * 6 + Math.sin(t * 5), 7.5, 7, "#ccd5f1", 2);
  oval(25 + back, -15 - jump * 6 + Math.sin(t * 5), 6, 4.5, snow);
  oval(12 + back, -4, 12, 4.7, "#c7cce8", 2, jump * .32);
  oval(3 + back, -15 - 2 * stretch, 19 + jump * 3, 14 + 3 * stretch, fur(-17, 24), 2.3);
  c.save();
  c.translate(back, 0);
  paint(shape("M-15 -21Q-15 -13 -11 -13L-11 -16 -6 -11 -6 -14 -1 -10 3 -20 8 -23Z"), "#a2abd0");
  paint(shape("M-14 -20Q-15 -15 -12 -15L-12 -18 -7 -13 -7 -16 -2 -13 0 -19Z"), snow);
  oval(10, -12, 10, 10, "#949dc7");
  oval(11, -13, 10, 9, fur(-15, 22));
  paint(shape("M2 -12Q5 -22 15 -20L11 -19 14 -18 7 -16 10 -16Z"), snow);
  oval(7 + back, -3, 10, 3.4, snow, 1.7, jump * .25);
  c.restore();
  if (!scrub) {
    oval(-15 - jump * 7, -5 - jump * 4, 4, 6, "#e2e4f4", 1.8, .38 + jump);
    oval(-6 - jump * 9, -5 - jump * 3, 4.6, 7, snow, 1.8, .48 + jump);
  }

  c.save();
  c.translate(-6 - jump * 5 - stretch * 2 + sniff, -34 - 4 * stretch + jump * 9 + Math.sin(t * 3.3) + rub * 2 + sniff);
  // The tail of the scarf trails behind the shoulders.
  c.save();
  c.translate(10, 10);
  c.rotate(-.4 * jump + .06 * Math.sin(t * 4));
  paint(shape("M0 -4Q11 -7 19 1L26 1 22 6 23 9Q10 8 7 4L0 4Z"), "#1746ae", 2);
  paint(shape("M2 -3Q12 -5 19 2L24 2 20 5Q14 6 9 2Z"), "#438cfa");
  paint(shape("M15 0L18 1 15 7 12 6Z"), "#77e2ff");
  c.restore();
  oval(-1, 10, 16, 6, "#173eab", 2);
  oval(-2, 10, 15, 4.5, "#398cfa");
  paint(shape("M-15 11Q-9 14 1 12L-4 15Q-13 15 -15 11Z"), "#83deff");
  oval(5, 12, 5, 5, "#164da8", 1.4);
  paint(shape("M5 8L6 11 9 12 6 13 5 16 4 13 1 12 4 11Z"), "#ffdb64");

  c.translate(-2 * nibble, 6 * nibble);
  c.rotate(-.42 * nibble - .16 * scrub + (greeting ? .16 : 0) + .05 * twitch);
  function ear(x: number, tilt: number) {
    c.save();
    c.translate(x, -9);
    c.rotate(tilt);
    paint(shape("M-4 4C-10 -12 -6 -31 0 -31C8 -30 8 -10 4 4Z"), "#e6edff", 2);
    paint(shape("M-5 -22Q-4 -31 0 -30Q4 -30 5 -21L1 -23 0 -20 -2 -23Z"), "#7581a7");
    paint(shape("M-3 0Q-5 -20 0 -21Q4 -19 2 0Z"), "#f4a8b8");
    paint(shape("M-2 -3Q-4 -16 0 -18L-1 -5Z"), "#ce7795");
    paint(shape("M3 -22Q6 -18 4 -7L2 -10 4 -12Z"), "#abb4d4");
    paint(shape("M-5 -19L-3 -22 -5 -8Z"), snow);
    c.restore();
  }
  ear(-6, -.18 + .18 * stretch + jump * 1.2 - twitch * .28);
  ear(6, .5 - .22 * stretch + jump * .97 + twitch * .5 + scrub * .32);

  // Fluffy cheeks, a white muzzle and a tiny twitching nose.
  paint(shape("M-19 -3Q-18 -17 -5 -17L-6 -20 0 -17 5 -19 4 -16Q16 -15 17 -3L20 0 17 1 19 4 15 5Q9 13 -5 10Q-23 11 -22 2Z"), fur(-3, 21), 2.2);
  paint(shape("M-10 -12L-3 -17 1 -14 0 -17 11 -10 5 -11 11 -7 3 -10 4 -8Z"), "#d8d8ed");
  paint(shape("M-8 -11L-3 -16 3 -12 1 -15 7 -10 2 -11 3 -9Z"), "#fffdf7");
  paint(shape("M3 8L14 3 11 3 15 0 11 0 15 -3Q11 -4 5 -1Z"), "#fbf4f8");
  oval(-13, 3, 8, 5, snow);
  oval(5, 3, 5, 2.5, "#f7b7bc");
  paint(shape("M-18 2Q-17 6 -13 3Q-15 8 -19 4Z"), "#744462");
  paint(shape("M-14 3L-26 4 -14 2ZM-14 5L-24 8 -13 4Z"), "#67537b");
  oval(-18, 1, 2.7, 1.9, "#d6748a", 1, t ? Math.sin(t * 17) * .2 : 0);
  if (blink) {
    paint(shape("M-9 -2Q-3 -7 2 -2L2 0Q-3 -3 -9 0Z"), ink);
  } else {
    oval(-4, -3, 5, 6, "#29223f");
    oval(-4, -1, 3.5, 3, "#476fba");
    oval(-4.4, -4, 3, 3.6, "#161936");
    oval(-5.8, -5.5, 1.9, 2, "#fff");
    oval(-2, -.6, 1, 1, "#d9faff");
  }
  if (scrub) {
    oval(-17, 14 - 11 * scrub - 6 * rub, 4, 7, "#d9dcf2", 1.6, -.5);
    oval(-6, 15 - 9 * scrub - 9 * rub, 5, 8, snow, 1.7, -.52);
  }
  c.restore();
}

export function drawFeedingSpot(c: Pen, bunny: SnowRabbit, carrot: GameSave["minner"]["carrot"], animation: number, drop: number) {
  const { x, y } = feedingSpot;
  c.save();
  c.translate(x, y);
  // A short trail of paired impressions leading away from the berries.
  for (const [dx, dy, angle] of [[-69,-32,.6], [-47,-12,.32], [-23,-4,.12], [2,0,-.2]]) {
    c.save();
    c.translate(dx, dy);
    c.rotate(angle);
    if (carrot === "bag") c.globalAlpha = .58;
    for (const [u, v, w] of [[-6,-2,4], [-3,2,4], [3,-6,8], [3,4,8]]) {
      c.fillStyle = "#ceeaff88";
      c.fillRect(u,v+2,w,4);
      c.fillStyle = "#293568bb";
      c.fillRect(u,v,w,4);
    }
    c.restore();
  }
  if (carrot === "snow") {
    const remaining = 1 - bunny.eaten / bites;
    const lift = animation ? 1 - smooth(0, .33, drop) : 0;
    const chewing = bunny.phase === "eat";
    if (remaining > 0) {
      c.fillStyle = "#17235170";
      c.fillRect(-18, 1, 37 * remaining, 5);
      drawCarrot(c, -17 + 17 * remaining, -47 * lift - (chewing ? 3 : 0),
        1.42 * Math.sqrt(remaining), .15 + .4 * lift);
    }
    if (chewing && bunny.eaten) {
      c.fillStyle = "#ff982b";
      for (let i = 0; i < bunny.eaten; i++) c.fillRect(-16 + i * 4, 3 + (i * 7) % 6, 3, 2);
    }
  } else if (carrot === "carried") {
    const pulse = animation ? .5 + .5 * Math.sin(animation * 3) : .65;
    const light = c.createRadialGradient(0, 0, 0, 0, 0, 34);
    light.addColorStop(0, "rgba(255,219,138," + (.27 + .25 * pulse) + ")");
    light.addColorStop(1, "#ffde8500");
    c.fillStyle = light;
    c.fillRect(-34, -34, 68, 68);
    // Keep the hint above the prints so it reads differently from a dropped carrot.
    const lift = Math.round(4 * pulse);
    drawCarrot(c, 0, -25 - lift, 1.5);
    c.translate(0, -12 - lift);
    for (let i = -2; i <= 2; i++) {
      const y = 4 - Math.abs(i) * 2;
      c.fillStyle = "#533151";
      c.fillRect(i * 3 - 2, y - 1, 5, 6);
    }
    c.fillStyle = "#fff3bb";
    for (let i = -2; i <= 2; i++) {
      c.fillRect(i * 3 - 1, 4 - Math.abs(i) * 2, 3, 3);
    }
  }
  c.restore();
}

export function drawRabbit(c: Pen, bunny: SnowRabbit, animation: number) {
  if (bunny.phase === "hidden" && !bunny.prints.length) return;
  c.save();
  c.clip(shape(bunny.spot.clip));
  for (const print of bunny.prints) {
    c.save();
    c.translate(print.x, print.y);
    c.scale(rabbitScale, rabbitScale);
    c.rotate(print.angle);
    c.globalAlpha = .54 * smooth(0, 6, 7 - print.age);
    c.fillStyle = "#24396d";
    c.fillRect(-6, -2, 3, 3);
    c.fillRect(-2, 1, 3, 3);
    for (const y of [-5, 4]) {
      c.fillRect(3, y, 7, 3);
      if (animation && print.age < .24) {
        const t = print.age / .24;
        c.fillStyle = "#f6fdff";
        c.fillRect(-14 * t, y * (1 + t), 3, 3);
        c.fillStyle = "#24396d";
      }
    }
    c.restore();
  }
  if (bunny.phase !== "hidden") {
    const jump = animation ? bunny.flight : 0;
    c.translate(Math.round(bunny.position.x), Math.round(bunny.position.y));
    c.scale(rabbitScale, rabbitScale);
    c.fillStyle = "#16235863";
    c.beginPath();
    c.ellipse(0, 0, 23 - 6 * jump, 5, 0, 0, Math.PI * 2);
    c.fill();
    c.scale(bunny.left ? 1 : -1, 1);
    c.translate(0, -21 * jump);
    c.lineJoin = "round";
    rabbit(c, bunny, animation);
  }
  c.restore();
}

export function drawGreeting(c: Pen, bunny: SnowRabbit, cat: Point, animation: number) {
  if (bunny.phase !== "friends" || bunny.age >= 1.8) return;
  for (const point of [cat, bunny.position]) {
    c.save();
    c.translate(point.x, point.y);
    if (point !== cat) c.scale(.82, .82);
    drawHeart(c, animation ? bunny.age : .55);
    c.restore();
  }
}
