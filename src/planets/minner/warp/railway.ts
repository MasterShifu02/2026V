import type { Frame, Point } from "../../../universe/travel/journey";
import { dot, glow, line, mix, random, smooth } from "../../../universe/travel/light";
import { drawExpress, railDistance } from "./express";

export type Projection = (along: number, across: number, height: number) => Point;

// Pinhole camera in the train's moving frame. The origin of the dolly is
// the centre of the glass at the ticketed seat, so the window stays put as we approach.
function camera(frame: Frame, inside: boolean) {
  const { w, h, time: t } = frame;
  const enter = smooth(1.93, 3.11, t);
  const retreat = smooth(2.98, 3.74, t);
  const crossing = smooth(3.28, 4.86, t);
  const catchUp = smooth(4.37, 5.39, t);
  const approach = smooth(5.12, 6.13, t);
  const side = smooth(4.96, 5.83, t);
  const yaw = inside ? -1.19 : mix(0.48 + 0.19 * (1 - enter), 0, side);
  const pitch = inside ? Math.atan((0.33 * h) / (0.79 * w)) : mix(0.23 + 0.045 * retreat, 0, side);
  const sin = Math.sin(yaw),
    cos = Math.cos(yaw);
  const up = Math.sin(pitch),
    forward = Math.cos(pitch);
  const wide = Math.min(w / (w < h ? 30 : 34), h / 14);
  const focal = inside ? 0.79 * w : Math.max(w, h) * 1.12;
  // Hold the wide shot while the train crosses the lower third. Keep the
  // windows large enough to read as a row of lights on narrow screens.
  const far = mix(0.245, 0.15, smooth(360, 920, w));
  const arrival = mix(0.024, 0.55, enter);
  const passing = mix(mix(arrival, far, retreat), 1, catchUp);
  const scale = inside
    ? Math.min(w / 19, h / 18)
    : wide * passing * Math.pow(Math.max(w / 1.54, h / 1.52) / wide, approach);
  const x = inside
    ? w * (w < h ? 0.303 : 0.245)
    : w * mix(0.247 + 0.084 * enter + 0.102 * crossing - 0.038 * catchUp, 0.5, side);
  const y = inside ? h * 0.705 : h * mix(0.526 + 0.135 * retreat - 0.109 * catchUp, 0.5, side);
  const distance = focal / scale;
  const project: Projection = (along, across, height) => {
    const a = along - (inside ? 9.6 : 0);
    const b = across - 1.51;
    const z = height - 2.83;
    const near = sin * a + cos * b;
    const k = focal / Math.max(0.32, distance - near * forward - z * up);
    return { x: x + (cos * a - sin * b) * k, y: y - (z * forward - near * up) * k };
  };
  return { project, scale };
}

const rng = random(39);
const sparks = Array.from({ length: 68 }, () => ({ u: rng(), v: rng(), z: rng(), power: rng() }));

function rails(frame: Frame, p: Projection, scale: number, inside: boolean) {
  const { c, time: t } = frame;
  const first = inside ? 1 : -33;
  const last = inside ? 74 : 34;
  const rail = (u: number, v: number) => {
    // Ease into the bend, then continue on a tangent out of the shot.
    const d = Math.max(0, u - 14);
    const bend = inside ? 5.8 * Math.sin(Math.min(Math.PI, d * 0.039)) ** 2 : (d * d * 0.016) / (1 + d * 0.03);
    return p(u, v - bend, 0);
  };
  c.save();
  c.globalCompositeOperation = "lighter";
  const width = Math.min(2.65, Math.max(0.42, scale * 0.055));
  const motion = railDistance(t);
  const strength = c.globalAlpha;
  const lightAt = (u: number) =>
    inside ? smooth(1, 9, u) * smooth(last, 18, u) : smooth(first, -11, u) * smooth(last, 12, u);
  for (let u = first - (motion % 1); u < last; u += 1) {
    const a = rail(u, -1.42),
      b = rail(u, 1.42);
    c.globalAlpha = strength * lightAt(u);
    line(c, a, b, "#e6985646", width * 1.3);
    if (Math.abs(u % 2) < 1 && u < 42) dot(c, b.x, b.y, width * 0.83, "#c48d56");
  }
  c.globalAlpha = strength;
  for (const side of [-1, 1]) {
    const a = rail(first, side),
      b = rail(last, side);
    c.beginPath();
    for (let i = first; i <= last; i++) {
      const q = rail(i, side * 1.09);
      c.lineTo(q.x, q.y);
    }
    for (const [size, color] of [
      [12, "#d9651b14"],
      [4, "#ff933044"],
      [1, "#ffda93c9"]
    ] as const) {
      const tint = c.createLinearGradient(a.x, a.y, b.x, b.y);
      tint.addColorStop(0, "#00000000");
      tint.addColorStop(inside ? 0.21 : 0.29, color);
      tint.addColorStop(inside ? 0.45 : 0.68, color);
      tint.addColorStop(1, "#00000000");
      c.lineWidth = width * size * (inside ? 0.76 : 1);
      c.strokeStyle = tint;
      c.stroke();
    }
  }
  const opacity = c.globalAlpha;
  for (const s of sparks) {
    const age = (s.u + t * (0.6 + s.power * 0.56)) % 1;
    const u = inside ? 26 - age * 24 : 9 - age * 37;
    const z = s.z * age * age * 2.5;
    const a = rail(u, 1 + s.v * 1.7);
    const b = rail(u - 0.65 * s.power, 1 + s.v * 1.7);
    c.globalAlpha = opacity * (1 - age) * 0.56;
    line(c, { x: a.x, y: a.y - z * scale }, { x: b.x, y: b.y - z * scale }, "#ffd67a", 0.38 + s.z * 0.75);
  }
  c.restore();
}

export function railway(frame: Frame, inside: boolean) {
  const { c, time: t } = frame;
  const { project: p, scale } = camera(frame, inside);
  c.save();
  if (inside) {
    // Dolly past the engine towards the house. The engine moves out of the
    // frame while the rails vanish ahead, without revealing hidden faces.
    const push = 1 + 2.7 * smooth(7.3, 8.44, t) ** 1.3;
    c.translate(frame.w * 0.56 * (1 - push), frame.h * 0.41 * (1 - push));
    c.scale(push, push);
  }
  const lit = inside ? 1 : smooth(2.24, 2.68, t);
  c.globalAlpha *= lit;
  if (lit > 0) {
    if (inside || t < 5.77) {
      c.save();
      if (inside) c.globalAlpha *= smooth(8.31, 7.58, t);
      rails(frame, p, scale, inside);
      c.restore();
    }
    drawExpress(c, p, scale, t, inside);
  }
  if (!inside && t < 3.35) {
    // Initially only the headlamp is visible, at its projected position.
    const lamp = p(13.96, 0, 2.5);
    c.globalAlpha = smooth(1.84, 2.24, t) * smooth(3.35, 2.54, t);
    const r = Math.max(1.5, scale * 0.66);
    glow(c, lamp.x, lamp.y, 11 * r, "#ffa345", 0.67);
    glow(c, lamp.x, lamp.y, 3 * r, "#ffce7d");
    dot(c, lamp.x, lamp.y, r, "#fff5c9");
  }
  c.restore();
}
