import { glow, mix, ramp, smooth, star, tau } from "../../../../universe/travel/light";
import { drawCarrot } from "../carrot";
import { drawCat, drawHeart, type CatSprites } from "../cat";
import { rabbit } from "../rabbit/drawRabbit";
import { allParts, figure, loosePart, keepsake } from "../snowman";
import { Walk } from "../walk";
import type { Point } from "../world";
import { dance, gifts, kicks, landing, revealTime, takeoff, type DancePose } from "./dance";
import { glint, oval, snowball, spray } from "./field";
import { liftMagic } from "./lift";
import { between, site, type Field, type Rolling } from "./rolling";
import { attachments, buildScale, headEdge, layers, noseSpot } from "./stack";

type Pen = CanvasRenderingContext2D;
const helperScale = .6;
function helper(c: Pen, x: number, y: number, time: number, hop: number, twigs = false) {
  c.save();
  c.translate(x, y);
  c.scale(helperScale, helperScale);
  oval(c, 0, 0, 28, 6, "#35438055");
  c.translate(0, -22 * hop);
  c.scale(1.15, 1.15);
  rabbit(c, { phase: "approach", age: time, greeting: false, flight: hop }, time);
  if (twigs) {
    // Hold the stems at the mouth as the head dips on each hop.
    c.translate(-22 - 5 * hop, -29 + 9 * hop + Math.sin(time * 3.3));
    c.scale(1.18, 1.18);
    c.translate(-13, 0);
    loosePart(c, 0);
    c.rotate(-.32);
    loosePart(c, 0);
    c.rotate(-1.25);
    c.scale(.72, .72);
    loosePart(c, 2);
  }
  c.restore();
}

function glitter(c: Pen, p: Point, amount: number, size: number) {
  for (let i = 0; i < 10; i++) {
    const angle = tau * i / 10 + amount;
    const radius = size * (.5 + amount);
    star(c, p.x + Math.cos(angle) * radius, p.y + Math.sin(angle) * radius, 6 * Math.sin(amount * Math.PI), "#fff6bd");
  }
}

function body(c: Pen, p: Point, scale: number, stage: number, parts: number, time: number, pose?: DancePose, form = 0, nose = 0) {
  const air = pose?.air ?? 0;
  oval(c, p.x, p.y, (39 - air * 9) * scale, 7 * scale, air > .3 ? "#33438830" : "#33438850");
  c.save();
  c.translate(p.x, p.y);
  c.scale(scale, scale);
  figure(c, stage, parts, time, Infinity, pose, form, nose);
  c.restore();
}

// A close-up of the last push. The ball rocks back and Freia sits down.
export const restTime = 1.85;
export function needHelp(c: Pen, roll: Rolling, sprites: CatSprites, t: number) {
  const { cat, field } = roll;
  const age = t || restTime;
  const brace = smooth(.08, .49, age) * smooth(.84, .54, age);
  const heave = smooth(.86, 1.37, age) * smooth(1.78, 1.41, age);
  const effort = brace * .63 + heave;
  const shift = 6 * brace + 11 * heave;
  const ballX = 37 + shift;
  c.save();
  c.translate(field.w / 2, field.h * .49);
  const scale = Math.min(field.w / 355, field.h / 370, 2);
  c.scale(scale, scale);
  // Paired tracks disappear into the drifts, hinting at a possible helper.
  for (let i = 0; i < 5; i++) {
    c.save();
    c.translate(107 + i * 27, -11 - 9 * i - i * i * 2);
    c.rotate(-.22 - .11 * i);
    c.globalAlpha = .53 - i * .095;
    for (const [x, y, r] of [[-5, 0, 2.2], [-2, 4, 2.2], [4, -4, 4.3], [5, 3, 4.3]]) {
      oval(c, x, y + 1.5, r, 1.9, "#ffffff");
      oval(c, x, y, r, 1.9, "#385c9d");
    }
    c.restore();
  }
  const rest = smooth(1.52, restTime, age);
  cat.position = { x: ballX - 94 - 17 * rest, y: 3 };
  cat.moving = age < restTime;
  cat.steps = age * 152;
  drawCat(c, sprites, cat, age, t, { pushing: cat.moving ? .24 + .74 * effort : 0 });
  spray(c, cat.position.x - 22, 0, -1, 0, age * 2.8, effort);
  oval(c, ballX, 1, 55, 10, "#4766ac66");
  snowball(c, ballX, -46, layers[0].radius, layers[0].spin + shift / layers[0].radius);
  c.restore();
}

export function rollScene(c: Pen, roll: Rolling, sprites: CatSprites, t: number, stacking: number) {
  const { cat, field, stage, radius, full } = roll;
  const at = site(field);
  const lifting = stacking >= 0;
  const travel = stage ? ramp(.12, .9, stacking) : stacking;
  const lift = smooth(.25, 1, travel);
  const center = lifting ? roll.lift(travel) : roll.center;
  const bounce = lifting ? 13 * Math.sin(lift * Math.PI) : 0;

  // A shallow continuous furrow, with one raised lip on the moonlit side.
  c.save();
  const tracks = 1 - smooth(.62, 1, stacking);
  c.globalAlpha = .68 * tracks;
  for (const edge of [true, false]) {
    c.beginPath();
    for (const mark of roll.marks) {
      const x = mark.x, y = mark.y + (edge ? 1 + mark.radius * .07 : 0);
      c.moveTo(x + mark.radius * .54, y);
      c.arc(x, y, mark.radius * .54, 0, tau);
    }
    c.fillStyle = edge ? "#e8f6ff" : "#7e9fd7";
    c.fill();
  }
  c.globalAlpha = tracks;
  for (let i = 0; i < roll.marks.length; i += 2) {
    const { paw } = roll.marks[i];
    oval(c, paw.x, paw.y, 4, 3, "#4b66a68c");
    for (const x of [-3, 0, 3]) oval(c, paw.x + x, paw.y - 4, 1.4, 1.3, "#4b66a688");
  }
  c.restore();
  if (stage) body(c, at, buildScale, stage, 0, t);
  if (stage && (full || lifting)) {
    const meet = smooth(0, .27, stacking);
    const room = roll.ball.x >= at.x ? 176 : 104;
    const approach = between({ x: at.x + 104, y: at.y + 5 }, { x: at.x + room, y: at.y + 21 }, meet);
    // Stay with the ball through the lift before hopping off to collect the twigs.
    const fetch = stage === 2 ? smooth(.81, 1, stacking) : 0;
    const hop = fetch ? Math.abs(Math.sin(fetch * Math.PI * 3)) : Math.sin(meet * Math.PI) + bounce / 13;
    const x = mix(approach.x, field.w + 45, fetch);
    if (lifting && t) {
      const paw = { x: cat.position.x + (cat.facing === "west" ? -28 : 28), y: cat.position.y - 9 - bounce };
      const rabbitPaw = { x: x - 17, y: approach.y - 5 - helperScale * 22 * hop };
      liftMagic(c, paw, rabbitPaw, center, radius, stacking);
    }
    helper(c, x, approach.y, t, hop);
  }
  const { x: dx, y: dy } = roll.heading;
  const pressure = lifting || !cat.moving ? 0 : roll.effort;
  const behind = cat.facing === "south";
  if (t && pressure && roll.weight > .2) {
    const foot = cat.position;
    spray(c, foot.x - dx * 22, foot.y - dy * 10, -dx, -dy, t * 2.7, pressure);
    const ridge = radius * .52;
    spray(c, roll.ball.x + dx * ridge, roll.ball.y + dy * ridge, dx, dy, t * 2.1, pressure * .6);
  }
  const freia = () => {
    c.save();
    if (lifting) c.translate(0, -bounce);
    drawCat(c, sprites, cat, t, t, {
      standing: !cat.moving && (!lifting || stacking < .55),
      pushing: lifting ? .75 * smooth(.55, .28, stacking) : pressure
    });
    c.restore();
  };
  if (behind) freia();
  const shadow = 1 - smooth(.3, .78, stacking);
  if (shadow) oval(c, center.x, Math.min(roll.ball.y, center.y + radius) + 2,
    radius * .95 * shadow, radius * .24 * shadow, "#30448757");
  if (!lifting) oval(c, roll.ball.x, roll.ball.y + 2, radius * .56, radius * .14, "#273a748c");
  // Settle the last partial turn onto the same ridges as the saved ball.
  const delta = layers[stage].spin - roll.spin;
  const spin = roll.spin + Math.atan2(Math.sin(delta), Math.cos(delta)) * lift;
  snowball(c, center.x, center.y, radius, spin);
  if (!lifting) {
    for (let i = -5; i <= 5; i++) {
      const x = roll.ball.x + i * radius * .112;
      const y = roll.ball.y + radius * (.1 - i * i * .005);
      oval(c, x, y, radius * .087, 1.5 + (i + 5) % 3, "#ddf1ff");
    }
  }
  if (!behind) freia();
  if (lifting && !stage) glitter(c, center, lift, radius + 9);
  if (!lifting && !cat.moving) glint(c, center.x, center.y - radius - 16, t);
}

export const pieceNames = ["Venstre arm", "Høyre arm", "Hår", "Øverste knapp", "Midterste knapp", "Nederste knapp", "Gulrotnese"];
export function assembly({ w, h }: Field) {
  const scale = Math.min(3.25, w / 166, h / 243);
  const base = { x: w / 2, y: h * .46 + scale * 77 };
  const spacing = Math.min(w / 7, 90);
  return {
    base, scale,
    bubble: { x: base.x - scale * headEdge, y: base.y + scale * noseSpot.y },
    targets: attachments.map(([x, y]) => ({ x: base.x + x * scale, y: base.y + y * scale })),
    loose: attachments.map((_, i) => ({ x: base.x + (i === 6 ? 0 : i - 2.5) * spacing, y: base.y + Math.min(100, h * .107) }))
  };
}
export type MovingPart = { index: number; point: Point; progress?: number };
export function decoration(c: Pen, index: number, p: Point, size: number) {
  c.save();
  c.translate(p.x, p.y);
  c.lineCap = c.lineJoin = "round";
  c.scale(size, size);
  if (index === 6) drawCarrot(c, 0, 0, 1.3, .1);
  else loosePart(c, index);
  c.restore();
}

function danceSnow(c: Pen, foot: Point, scale: number, age: number) {
  c.save();
  c.translate(foot.x, foot.y);
  c.scale(scale, scale);
  // Short fans of powder at the kicking heel and a double landing.
  for (const [index, start] of kicks.entries()) {
    const p = (age - start - .05) / .33;
    if (p > 0 && p < 1) {
      const side = index % 2 ? 1 : -1;
      spray(c, side * 24, 1, side, 0, p * .24, Math.sin(p * Math.PI) * .45);
    }
  }
  for (const side of [-1,1]) {
    const land = (age - landing) / .4;
    if (land > 0 && land < 1) spray(c, side * 17, 2, side, 0, land * .33, Math.sin(land * Math.PI) * .7);
    // Two curling trails follow the hands up, then drift apart.
    for (let i = 0; i < 9; i++) {
      const p = (age - takeoff + .07 - i * .037) / .77;
      if (p <= 0 || p >= 1) continue;
      const x = side * (32 + 37 * Math.sin(p * 2.4) + 5 * Math.sin(i * 4));
      const y = -54 - 97 * Math.sin(p * 2.1) + i * 3;
      const r = Math.sin(p * Math.PI) * (i % 3 ? 1.8 : 4.2);
      if (!(i % 3)) glow(c, x, y, r * 2.6, "#ffdf80", .72);
      star(c, x, y, r, i % 3 ? "#ffffff" : "#fff6c4");
    }
  }
  c.restore();
}

// A soft wave of powder climbs from the feet as the packed snow wakes up.
function awaken(c: Pen, foot: Point, scale: number, age: number) {
  const p = age / revealTime;
  if (p >= 1) return;
  const light = Math.sin(p * Math.PI);
  const y = foot.y - scale * mix(5, 145, p);
  glow(c, foot.x, y, scale * 55, "#fff5c5", .42 * light);
  for (let i = 0; i < 26; i++) {
    const progress = (p - (i % 13) * .023) / .72;
    if (progress < 0 || progress > 1) continue;
    const a = Math.PI * (progress * 2.4 + i * .69);
    const x = foot.x + scale * (i % 8 < 4 ? 1 : -1) * (34 + Math.sin(a) * 16);
    const py = foot.y - scale * (progress * 148 + Math.cos(a) * 7);
    const r = scale * Math.sin(Math.PI * progress) * (i % 4 ? 1.15 : 3.4);
    if (!(i % 4)) glow(c, x, py, 2.8 * r, "#ffe091", .68);
    star(c, x, py, r, i % 4 ? "#ffffff" : "#fffad5");
  }
}

export const dropTime = 1.65;
const deliveryTime = 2.25;
export function dressScene(c: Pen, field: Field, cat: Walk, sprites: CatSprites, t: number, age: number,
  parts: number, carrot: boolean, awake: boolean, moving?: MovingPart) {
  const { base, scale, loose, targets } = assembly(field);
  const deliver = !awake && !parts;
  const arrive = deliver ? smooth(0, .82, age) : 1;
  const foot = between(site(field), base, arrive);
  const form = awake ? smooth(.12, revealTime - .08, age) : 0;
  const nose = awake ? smooth(0, .28, age) : 0;
  if (awake && t) awaken(c, foot, scale, age);
  if (awake) age = Math.max(0, age - revealTime);
  const pose = awake ? dance(age) : undefined;
  if (pose && t) danceSnow(c, foot, scale, age);
  body(c, foot, mix(buildScale, scale, arrive), awake ? 4 : 3, parts, t, pose, form, nose);
  const side = scale * 59;
  // Bring the bundle across the foreground to Freia, then hop back to watch.
  const out = deliver ? smooth(.15, 1.28, age) : 1;
  const back = deliver ? smooth(1.52, deliveryTime, age) : 1;
  const hop = Math.abs(Math.sin((out * 5 + back * 3) * Math.PI));
  const joy = pose?.bunny ?? 0;
  const landing = { x: loose[1].x + 42, y: loose[1].y + 12 };
  const bunny = between(between({ x: field.w + 45, y: landing.y }, landing, out), { x: base.x + side, y: base.y + 5 }, back);
  helper(c, bunny.x, bunny.y, t, hop + joy, out < 1);
  cat.position = { x: foot.x - mix(108, side, arrive), y: foot.y + mix(15, 6, arrive) };
  cat.facing = "east";
  c.save();
  const sneeze = pose ? smooth(.44,.57,age) * smooth(.84,.59,age) : 0;
  if (sneeze) c.translate(3 * Math.sin(age * 65), -sneeze * 6);
  drawCat(c, sprites, cat, t, t, { blink: sneeze > .2 });
  c.restore();
  if (awake) {
    const puff = smooth(.32, .75, age);
    if (puff > 0 && puff < 1) {
      c.save();
      c.globalAlpha = 1 - puff;
      for (let i = 0; i < 20; i++) {
        const x = mix(foot.x - scale * 28, cat.position.x + (i % 4) * 7, puff);
        const y = mix(foot.y - scale * 103, cat.position.y - 46 - (i * 13 % 61), puff);
        c.fillStyle = "#fcffff";
        c.fillRect(x, y, 4, 4);
      }
      c.restore();
    }
    // Send each keepsake from the outstretched hand to Freia.
    for (const [i, kind] of (["key", "flake"] as const).entries()) {
      const pass = smooth(gifts[i], gifts[i] + .92, age);
      if (pass > 0 && pass < 1) {
        const y = mix(foot.y - scale * 50, cat.position.y - 66, pass) - Math.sin(Math.PI * pass) * 43;
        const x = mix(foot.x - scale * 51, cat.position.x, pass) - Math.sin(Math.PI * pass) * 20;
        keepsake(c, kind, x, y, 3.6 * Math.sin(Math.PI * pass));
      }
    }
    const heart = age - gifts[1] - .78;
    if (heart > 0 && heart < 1.8) {
      c.save();
      c.translate(cat.position.x - 23, cat.position.y);
      drawHeart(c, heart * 3.2);
      c.restore();
    }
    return;
  }
  if (out < 1) return;
  const needsNose = parts === allParts;
  if (needsNose) {
    const nose = targets[6];
    const gap = moving ? Math.hypot(moving.point.x - nose.x, moving.point.y - nose.y) : Infinity;
    c.save();
    c.globalAlpha = smooth(12, 40, gap);
    c.translate(nose.x, nose.y);
    c.scale(1.35, 1.35);
    glint(c, 0, 0, t);
    c.restore();
  }
  for (let i = 0; i <= 6; i++) {
    if ((i === 6) !== needsNose || parts & (1 << i)) continue;
    if ((i === 6 && !carrot) || moving?.index === i) continue;
    const item = loose[i];
    oval(c, item.x, item.y + 4, 32, 22, "#e1f3ffae");
    oval(c, item.x, item.y, 32, 22, "#607dc77a");
    const drop = deliver ? smooth(1.28, dropTime, age) : 1;
    const source = i < 3 ? between({ x: landing.x - 28 * helperScale, y: landing.y - 32 * helperScale }, item, drop) : item;
    decoration(c, i, source, i < 3 ? 1.56 : i === 6 ? 2 : 2.24);
  }
  if (moving) {
    glow(c, moving.point.x, moving.point.y, 46, "#fff0aa");
    const fitted = moving.index === 6 ? scale * .92 / 1.3 : scale;
    decoration(c, moving.index, moving.point, mix(2.25, fitted, moving.progress ?? 0));
  }
}
