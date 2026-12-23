import { glow, mix, random, smooth, tau } from "../../../../../universe/travel/light";
import { layer } from "../globe/art";
import { star } from "./constellation";
import { diameter, home } from "./sky";

type Pen = CanvasRenderingContext2D;
type Vertex = [number, number];

export const canoe = { x: home.x + 212, y: home.y - 20 };
export const crossing = 9;
export const strokePeriod = 1.5;
export const firstStroke = .95;

// The sky tracks part of the crossing. At the end the moving lights dissolve
// and the original constellation reappears where the player left the lens.
export function voyage(center: typeof home, age: number) {
  const sail = smooth(.5, 7.4, age);
  const follow = smooth(0, 1.6, age) * smooth(crossing, 7.25, age);
  const camera = {
    x: mix(center.x, canoe.x + 56 + 112 * sail, follow),
    y: mix(center.y, canoe.y - 2, follow)
  };
  const distance = age >= 7.5 ? 0 : Math.round(224 * sail);
  return {
    camera, distance,
    x: diameter / 2 + canoe.x - Math.round(camera.x) + distance,
    y: diameter / 2 + canoe.y - Math.round(camera.y),
    light: smooth(0, .85, age) * smooth(7.5, 6.35, age)
  };
}

const hull: Vertex[] = [
  [-61, -12], [-40, -5], [-18, -3], [16, -3], [40, -5], [62, -13],
  [52, 2], [38, 9], [19, 12], [-22, 12], [-40, 9], [-53, 2], [-61, -12]
];

function path(c: Pen, points: Vertex[], color: string, width: number, fill?: string) {
  c.beginPath();
  for (const [x, y] of points) c.lineTo(x + .5, y + .5);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}

// The rear canoe is a little farther away. Stagger the strokes so the
// boats bob independently as they travel together.
const pair = [
  { x: -40, y: -21, phase: .52, tint: "#b1d6ff", near: false },
  { x: 40, y: 34, phase: 0, tint: "#82ffed", near: true }
];
type Canoe = typeof pair[number];

const silver = "#ffffff";
const scale = .8;

// Only a few stars along each keel are visible before the crossing.
const arcs = [
  [0, 10, 9, 8, 6, 5].map(i => hull[i]),
  [0, 11, 9, 8, 7, 5].map(i => hull[i])
];

function hint(c: Pen, craft: Canoe, clarity: number, t: number, opacity: number) {
  const arc = arcs[craft.near ? 1 : 0];
  c.globalAlpha = opacity * clarity * .38;
  path(c, arc, craft.tint, 1.1);
  arc.forEach(([x, y], i) => {
    const tip = i === 0 || i === arc.length - 1;
    c.globalAlpha = opacity * (.45 + clarity * .45);
    star(c, x, y, tip ? 4 : 2 + i % 2, t + craft.phase, craft.tint);
  });
}

function paddler(c: Pen, craft: Canoe, phase: number, light: number, detail: number, t: number) {
  const { near, tint } = craft;
  const reach = Math.cos(phase);
  const lean = Math.round(3 * reach);
  const shoulder = near ? -20 : -25;
  const hand = Math.round(12 + reach * 5);
  const lift = Math.round(11 * Math.max(0, -Math.sin(phase)));
  const top = shoulder - 1 - Math.round(lift * .45);
  const blade = Math.round(10 + reach * 25);
  const tip = 21 - lift;
  const width = near ? 5 : 7;

  c.save();
  c.translate(-6, 0);
  c.globalAlpha = detail;
  // Keep the figures as lines between stars, even when they start paddling.
  path(c, [[-5, -3], [lean - width, shoulder + 3], [lean, shoulder - 2],
    [lean + width, shoulder + 3], [5, -3]], silver, 1.5);
  path(c, [[lean + 2, shoulder + 1], [hand, top]], silver, 1.6);
  path(c, [[lean - 2, shoulder + 2], [hand - 8, shoulder + 12 - lift * .3],
    [hand + (blade - hand) * .32, top + (tip - top) * .32]], silver, 1.6);
  if (near) {
    const sway = Math.round(2 * Math.sin(phase));
    path(c, [[lean - 1, shoulder - 11], [lean - 6, shoulder - 9], [lean - 9, shoulder - 2],
      [lean - 13, shoulder + 3], [lean - 19, shoulder + 5 + sway], [lean - 12, shoulder + 6 + sway],
      [lean - 7, shoulder + 3], [lean - 3, shoulder - 5]], silver, 1, silver);
  }
  c.save();
  c.translate(hand, top);
  const length = Math.hypot(blade - hand, tip - top);
  c.rotate(-Math.atan2(blade - hand, tip - top));
  path(c, [[0, 0], [0, length]], "#0a3560", 3);
  path(c, [[0, 0], [0, length]], "#eaffff", 1.5);
  path(c, [[0, length - 13], [-3, length - 9], [-2, length], [2, length], [3, length - 9], [0, length - 13]], tint, 1.2, "#367fac");
  c.restore();
  star(c, hand, top, 2, t, silver);
  star(c, blade, tip, 3, t, tint);
  c.globalAlpha = light;
  c.fillStyle = silver;
  c.beginPath();
  c.arc(lean, shoulder - 7, near ? 5 : 5.5, 0, tau);
  c.fill();
  c.globalAlpha = 1 - light * .7;
  star(c, lean, shoulder - 7, 5, t, silver);
  c.restore();
}

const rng = random(1212);
const flecks = Array.from({ length: 252 }, () => ({
  x: rng(), depth: rng() ** 2, phase: rng() * tau, span: 1 + Math.floor(10 * rng() ** 2)
}));

function river(c: Pen, t: number, distance: number, phase: number, light: number, craft: Canoe) {
  c.save();
  c.translate(0, 13);
  c.save();
  c.scale(1, .14);
  glow(c, 0, 44, 245, craft.tint, .34);
  c.restore();
  for (const f of flecks) {
    const x = Math.round((craft.near ? f.x : 1 - f.x) * 600 - 188 - distance + 3 * Math.sin(t + f.phase));
    if (Math.abs(x) > 280) continue;
    const y = Math.round(f.depth * 44 + 2 * Math.sin(f.phase + t * 1.5) + .00036 * x * x);
    c.fillStyle = f.phase < 2 ? "#e4ffff" : craft.tint;
    c.globalAlpha = light * (.48 + .42 * Math.cos(t * 3 + f.phase)) * (1 - f.depth) * smooth(245, 60, Math.abs(x));
    c.fillRect(x, y, f.span, 1);
  }
  for (let i = 0; i < 31; i++) {
    const f = flecks[craft.near ? i : i + 31];
    const age = (f.x + t * .46) % 1;
    const x = Math.round(-34 - age * 94);
    const y = Math.round(1 + Math.sin(f.phase) * age * 18 - 12 * Math.sin(age * Math.PI) * f.depth);
    c.globalAlpha = light * (1 - age) * smooth(0, 40, distance);
    star(c, x, y, i % 6 ? 1 : 3, t, craft.tint);
  }
  // Rings spread from the catch of each blade.
  const ripple = (phase / tau + 1) % 1;
  for (const offset of [0, .18]) {
    const u = ripple - offset;
    if (u <= 0) continue;
    c.globalAlpha = light * (1 - u) * .8;
    c.strokeStyle = "#bffffa";
    c.beginPath();
    c.ellipse(29 - ripple * 53, 7, 4 + 30 * u, 1 + u * 5, 0, 0, tau);
    c.stroke();
  }
  c.restore();
}

export function createCanoe() {
  // Reuse a single work surface for each boat and its rippled reflection.
  const boat = layer(180, 96);
  return (c: Pen, scene: ReturnType<typeof voyage>, detail: number, t: number, age: number) => {
    const { x, y, distance, light } = scene;
    const returning = age >= 7.5;
    const reveal = returning ? 0 : smooth(0, .7, age);
    if (Math.abs(x - diameter / 2) > 320 && !light) return;
    const opacity = returning ? smooth(7.5, crossing, age) : smooth(7.5, 6.5, age);
    for (const craft of pair) {
      const phase = (age - firstStroke) * tau / strokePeriod + craft.phase;
      const stroke = returning ? -3.2 : mix(-3.2, phase, smooth(0, .85, age));
      const drift = Math.round(light * 5 * Math.sin(age * 1.3) * (craft.near ? 1 : -1));
      c.save();
      c.translate(x + Math.round((craft.x + drift) * scale), y + Math.round(craft.y * scale));
      c.scale(scale, scale);
      if (reveal < 1) hint(c, craft, detail, t, opacity * (1 - reveal));
      if (!reveal) {
        c.restore();
        continue;
      }
      boat.clearRect(0, 0, 180, 96);
      boat.save();
      boat.translate(90, 54 + Math.round(light * 1.6 * Math.sin(phase)));
      boat.rotate(light * .023 * Math.sin(phase + .7));
      boat.lineJoin = "round";
      boat.lineCap = "round";
      boat.globalAlpha = detail;
      path(boat, hull, craft.tint, 1.3, "#0b2452cd");
      path(boat, hull.slice(0, 6), "#e8ffff", 1.4);
      if (light) {
        boat.globalAlpha = light;
        path(boat, [[-54, -6], [-39, 0], [-17, 2], [16, 2], [39, 0], [55, -7]], craft.tint, 1.5);
        path(boat, [[-4, 6], [0, 4], [4, 6], [0, 9], [-4, 6]], "#caffff", 1);
      }
      boat.globalAlpha = 1;
      hull.slice(0, -1).forEach(([sx, sy], i) => star(boat, sx, sy, i === 0 || i === 5 ? 6 : 3, t, craft.tint));
      paddler(boat, craft, stroke, light, detail, t);
      boat.restore();

      if (light) {
        c.globalAlpha = light;
        river(c, t, distance, phase, light, craft);
        for (let j = 0; j < 46; j += 2) {
          c.globalAlpha = light * .33 * (1 - j / 46);
          const shift = Math.round(Math.sin(j * 1.8 + t * 3) * (2 + j * .12));
          c.drawImage(boat.canvas, 0, 65 - j, 180, 2, shift - 90, 15 + j, 180, 1);
        }
      }
      c.globalAlpha = opacity * reveal;
      c.drawImage(boat.canvas, -90, -54);
      c.restore();
    }
  };
}
