import { mix, smooth, star, tau } from "../../../universe/travel/light";
import { glow } from "./weather";
import { drawCarrot } from "./carrot";
import { centres, headEdge, noseSpot, section } from "./snow/stack";
import { glint } from "./snow/field";
import type { DancePose } from "./snow/dance";
import { spritePainter } from "./sprite";

type Pen = CanvasRenderingContext2D;

// Keep the foot of the snowman just above the walkable path.
export const drift = { x: 895, y: 246 };
export const snowmanStop = { x: 807, y: 302 };
const size = .85;
export const noseBubble = { x: drift.x - size * headEdge, y: drift.y + size * noseSpot.y };
export const snowHeights = [34, 59 * size, 97 * size, 157 * size, 157 * size];
export const snowActions = ["Bygg en snømann", "Legg på den andre snøballen", "Sett på hodet", "Snømannen", "Hils på Olaf"];

const pixel = spritePainter({
  "#": "#191836", n: "#152960", b: "#3258a5", l: "#679ae0", h: "#abe3ff",
  s: "#554466", p: "#ffabb1", f: "#ffd2d2", i: "#395286", w: "#fffaf0", g: "#fcaf2c", y: "#ffea83", o: "#8c431f", r: "#ca4416", a: "#ff8e1e"
});
const key = [
  "..###..........",
  ".#yyy#.........",
  "#yg#og########.",
  "#g###yyyyyyyyg#",
  "#yg#oggggggggo#",
  ".#ggg####g#g#g#",
  "..###...#o###o#",
  ".........#...#."
];

// The same two silhouettes appear at their destinations in the workshop.
export function keepsake(c: Pen, kind: "key" | "flake", x: number, y: number, scale: number) {
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.scale(scale, scale);
  glow(c, 0, 0, 17, kind === "key" ? "#ffb832" : "#30dfff");
  if (kind === "key") {
    c.rotate(-.56);
    pixel(c, key, -7, -4);
  } else {
    for (let i = 0; i < 6; i++) {
      c.rotate(tau / 6);
      c.fillStyle = "#075eab";
      c.fillRect(-1.4, -9, 2.8, 9);
      c.fillStyle = "#e8ffff";
      c.fillRect(-.8, -8, 1.6, 8);
      for (const side of [-1, 1]) {
        c.fillRect(side * 1.5 - .8, -5, 1.6, 1.6);
        c.fillRect(side * 2.6 - .8, -6, 1.6, 1.6);
      }
    }
  }
  c.restore();
}

// The proportions follow the reference, mirrored so Olaf looks towards Freia.
// Draw the separate pieces about the waist so the feet stay planted in a bow.
const paths = new Map<string, Path2D>();
function paint(c: Pen, d: string, fill: string | CanvasGradient, stroke = "", width = 1.6) {
  let p = paths.get(d);
  if (!p) {
    p = new Path2D(d);
    paths.set(d, p);
  }
  if (stroke) {
    c.lineWidth = width;
    c.strokeStyle = stroke;
    c.stroke(p);
  }
  if (fill) {
    c.fillStyle = fill;
    c.fill(p);
  }
}

function snow(c: Pen, d: string, x: number, y: number, radius: number) {
  const shade = c.createRadialGradient(x - radius * .24, y - radius * .35, 1, x, y, radius);
  shade.addColorStop(0, "#fffef6");
  shade.addColorStop(.5, "#e5f4ff");
  shade.addColorStop(.78, "#b2d3f7");
  shade.addColorStop(1, "#6783be");
  paint(c, d, shade, "#182752", 3);
}

function coal(c: Pen, x: number, y: number) {
  c.save();
  c.translate(x, y);
  paint(c, "M-5 0L-3 -5L2 -5L5 -2L5 2L2 5L-2 5Z", "#20202d", "#0e1124");
  paint(c, "M-4 0L-2 -4H2L-1 -2Z", "#5e6072");
  c.restore();
}

function feet(c: Pen, form: number, pose?: DancePose) {
  for (const side of [-1, 1]) {
    c.save();
    const kick = pose ? Math.max(0, pose.kick * side) + pose.air * .68 : 0;
    c.translate(side * (17 + 13 * kick), -4 - kick * 8 - 9 * (1 - form));
    c.scale(form, form);
    c.rotate(-side * .59 * kick);
    snow(c, "M-10 1Q-9 -13 0 -10Q9 -12 10 1Q10 6 0 6Q-10 6 -10 1", 0, -2, 11);
    c.restore();
  }
}

function base(c: Pen, parts: number, form: number) {
  c.save();
  c.translate(0, mix(centres[0], -30, form) + 30);
  section(c, 0, -30, 33, form);
  if (parts & 16) coal(c, 0, mix(-40, -35, form));
  if (parts & 32) coal(c, -4 * form, mix(-20, -18, form));
  c.restore();
}

function hair(c: Pen) {
  const sprigs = "M0 -67Q-1 -82 7 -91L4 -86L7 -83M2 -67Q7 -84 12 -78M-1 -67Q-2 -85 -10 -87M-3 -68Q-7 -81 -15 -77M-10 -78L-9 -82";
  paint(c, sprigs, "", "#211628", 2.6);
  paint(c, sprigs, "", "#714124", 1);
}

function head(c: Pen, alive: boolean, blink: boolean, parts: number, form: number, nose: number) {
  if (parts & 4) {
    c.save();
    c.translate(0, 13 * (1 - form));
    hair(c);
    c.restore();
  }
  section(c, 2, -36, 36, form);
  if (!alive) return;
  c.save();
  c.globalAlpha *= smooth(.55, .98, form);
  paint(c, "M-22 -42Q-20 -49 -10 -47Q5 -44 13 -48Q20 -50 23 -40Q18 -34 0 -34Q-18 -34 -22 -42", "#e6f5ff");
  // Give the eyes a little space above the carrot and blush at both cheeks.
  c.save();
  c.scale(2, 2);
  pixel(c, [
    ".fppf...........fppf.",
    "..ff.............ff..",
    "....s..........s.....",
    "....ss........ss.....",
    ".....ssnnnnnnss......",
    "......nwwwwnnn.......",
    "......inwwwnni.......",
    ".......snnnns........",
    ".........ii.........."
  ], -11, -20);
  pixel(c, ["..sss.......sss..", ".s.............s."], -9, -33);
  for (const x of [-9, 1]) {
    if (blink) {
      pixel(c, [".sss.", "s...s"], x, -27);
    } else {
      pixel(c, [
        ".ssss.",
        "swwwws",
        "ww###w",
        "ww###w",
        "w####w",
        ".iiih.",
        "..hh.."
      ], x, -30);
    }
  }
  c.restore();
  c.restore();
  c.save();
  c.translate(0, 8 * (1 - form));
  if (nose < 1) {
    c.save();
    // Fold the leaves behind one solid cone as the carrot sinks in.
    c.beginPath();
    c.rect(0, -54, 7 * (1 - nose), 20);
    c.clip();
    drawCarrot(c, -7, -44, .92, .1);
    c.restore();
    c.translate(0, -44);
    c.scale(mix(1.15, 1, nose), mix(.55, 1, nose));
    c.translate(0, 44);
  }
  paint(c, "M-16 -40Q-17 -43 -6 -49Q1 -51 2 -45Q3 -40 -4 -39Z", "#ed6c18", "#843711", 2);
  paint(c, "M-16 -42Q-3 -45 1 -47Q2 -41 -4 -41Z", "#c74914");
  paint(c, "M-11 -44Q-5 -50 -2 -47L-6 -46L-5 -44L-8 -45Z", "#ffc257");
  c.restore();
}

function armBranch(c: Pen) {
  const arm = "M0 0L11 -5L26 -12L33 -14M26 -12L30 -18M26 -12L26 -19M26 -12L34 -11M26 -12L22 -17";
  paint(c, arm, "", "#231522", 4.4);
  paint(c, arm, "", "#83502d", 2);
}

// Bit order is shared by the loose pieces, their targets and the saved figure.
export const allParts = 63;
export function loosePart(c: Pen, index: number) {
  c.save();
  if (index < 2) {
    c.scale(index === 0 ? -1 : 1, 1);
    c.rotate(.25);
    c.translate(-16, 7);
    armBranch(c);
  } else if (index === 2) {
    c.translate(0, 79);
    hair(c);
  } else coal(c, 0, 0);
  c.restore();
}

function upper(c: Pen, stage: number, time: number, age: number, parts: number, form: number, nose: number, pose?: DancePose) {
  const alive = stage === 4;
  const bow = pose?.bow ?? (alive ? smooth(.48, 1.2, age) * smooth(2.2, 1.44, age) : 0);
  c.save();
  c.translate(0, -48);
  c.rotate(-.35 * bow + (pose?.lean ?? 0));
  c.scale(1, 1 - .13 * bow);
  c.save();
  c.translate(0, (centres[1] + 61) * (1 - form));
  for (const side of [-1, 1]) {
    if (!(parts & (side < 0 ? 1 : 2))) continue;
    c.save();
    c.scale(side, 1);
    c.translate(mix(18, 14, form), -16);
    const wave = alive && !pose && side < 0 && age > 6 && time % 17 < 2 ? Math.sin(time % 17 * Math.PI) * .62 : 0;
    const swing = pose ? pose.raise + side * pose.kick * .52 + (side < 0 ? .55 : .72) * bow : 0;
    c.rotate(.25 - swing - wave + (side > 0 ? .34 * bow : 0));
    armBranch(c);
    c.restore();
  }
  section(c, 1, -13, 19, form);
  if (parts & 8) coal(c, form, mix(-13, -11, form));
  c.restore();
  if (stage >= 3) {
    c.translate(-2 * form, -24 + (centres[2] + 104) * (1 - form));
    c.rotate(-bow * .29 + (pose?.tilt ?? 0));
    c.translate(0, 4);
    head(c, alive, pose?.blink ?? (!alive || bow > .53 || time % 5.4 > 5.21), parts, form, nose);
  }
  c.restore();
}

export type SnowAction = { age: number; kind: "greet" | "missing" };

// Rasterize only Olaf on a two-pixel grid. Leave the gifts and glow at map resolution.
let sprite: Pen | undefined;
function olafSprite() {
  const canvas = document.createElement("canvas");
  canvas.width = 80;
  canvas.height = 92;
  const pen = canvas.getContext("2d")!;
  pen.translate(40, 86);
  pen.scale(.5, .5);
  pen.lineCap = "round";
  pen.lineJoin = "round";
  return pen;
}

export function figure(c: Pen, stage: number, parts: number, time: number, age = Infinity, pose?: DancePose, form = stage === 4 ? 1 : 0, nose = 1) {
  c.save();
  c.lineCap = c.lineJoin = "round";
  if (pose) c.translate(0, -pose.lift);
  if (form) feet(c, form, pose);
  if (pose) {
    c.translate(pose.shift, 0);
    c.scale(1 + pose.squash * .45, 1 - pose.squash);
  }
  base(c, parts, form);
  if (stage >= 2) upper(c, stage, time, age, parts, form, nose, pose);
  c.restore();
}

export function drawSnowman(c: Pen, stage: number, time: number, parts: number, action?: SnowAction) {
  const age = action?.age ?? Infinity;
  const reduced = !time;
  c.save();
  c.translate(drift.x, drift.y);
  c.fillStyle = "#111b5777";
  c.beginPath();
  c.ellipse(0, 0, stage ? 33 * size : 31, 8, 0, 0, tau);
  c.fill();
  if (!stage) {
    c.save();
    c.scale(2, 2);
    pixel(c, [
      "...........wwwwww............",
      ".........wwwwwwwwhh..........",
      "........wwwwwwhhhhhl.........",
      ".......wwwwwhhhhhhhhl........",
      ".....whwwwwwhhhhhhhlll.......",
      "....whhwwwhhhhhhhhllllhww....",
      "...wwhhhhhhhhhhllllllhwhhl...",
      "..whhhhhhlllllllllhhhhlllll..",
      ".hhlllllllbbllllllhlllllbbll.",
      "hlllllbbbbbbbbbbbllllbbbbbbll",
      "llbb....bnbbbbbbbbbbbbnb...b.",
      "..........nnnnnnnbnb........."
    ], -14, -10);
    c.restore();
  } else {
    const pen = sprite ??= olafSprite();
    pen.clearRect(-80, -172, 160, 184);
    figure(pen, stage, stage === 4 ? allParts : parts, time, reduced ? Infinity : age);
    c.imageSmoothingEnabled = false;
    c.drawImage(pen.canvas, -80 * size, -172 * size, 160 * size, 184 * size);
  }
  if (reduced && action?.kind === "greet") star(c, 29 * size, -128 * size, 9, "#fff29f");
  if (stage === 3 && parts === allParts) {
    c.translate(size * noseSpot.x, size * noseSpot.y);
    const flash = action?.kind === "missing" && age < .9;
    c.scale(.72, .72);
    if (flash) glow(c, 0, 0, 32, "#ff891d");
    glint(c, 0, 0, time);
  } else if (stage < 4) {
    const x = 12;
    const y = 4 - snowHeights[stage];
    glow(c, x, y, 15, "#ffdf7b");
    star(c, x, y, 8 + 2 * Math.sin(time * 3), "#fffbd4");
  }
  c.restore();
}
