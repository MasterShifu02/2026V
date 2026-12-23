import { expect, test } from "@playwright/test";
import { ForestPass, type ForestSound } from "../src/planets/minner/map/forest/forestPass";
import { forestSamples } from "../src/planets/minner/map/forest/sounds";
import { gate, lake } from "../src/planets/minner/map/forest/trail";
import { ForestJourney } from "../src/planets/minner/map/forest/journey";
import { Walk } from "../src/planets/minner/map/walk";

test("første tur viser alltid skyggen ved svingen, selv ved høyeste trekning", () => {
  const pass = new ForestPass(false, () => .999);
  const sounds: ForestSound[] = [];
  const hear = (cue: ForestSound) => sounds.push(cue);
  pass.advance(gate.y + 720, .05, hear);
  expect(pass.shadow).toBeUndefined();
  pass.advance(gate.y + 940, .05, hear);
  expect(pass.shadow).toEqual({ kind: "crossing", progress: 0 });
  expect(pass.inOpenSnow).toBe(false);
  pass.advance(gate.y + 1020, .7, hear);
  expect(pass.inOpenSnow).toBe(true);
  expect(sounds).toEqual(["hollow", "snap"]);
});

test("senere turer har 35 % sjanse for en skygge og kan ha bare vind", () => {
  for (const roll of [.3499, .35, .9]) {
    const pass = new ForestPass(true, () => roll);
    const cues: ForestSound[] = [];
    const advance = (distance: number, dt = .05) => pass.advance(gate.y + distance, dt, cue => cues.push(cue));
    advance(550);
    expect(cues).toEqual([]);
    advance(700);
    advance(940);
    expect(cues).toEqual(roll === .9 ? ["hollow"] : ["creak", "snap"]);
    expect(pass.shadow?.kind).toBe(roll < .35 ? "glimpse" : undefined);
    expect(pass.listen).toBe(roll === .9 ? undefined : 0);
    advance(940, 1.4);
    expect(pass.listen).toBeUndefined();
    if (roll < .35) expect(pass.shadow?.progress).toBeCloseTo(1.4 / 1.5);
    advance(940, .1);
    expect(pass.shadow).toBeUndefined();
    const heard = [...cues];
    for (const distance of [30, 690, 950, 1850, 960, 550, 0]) advance(distance);
    expect(cues).toEqual(heard);
    expect(pass.shadow).toBeUndefined();
  }
});

test("Freia fortsetter uten stopp og det blir stille før vannet", () => {
  const walk = new Walk();
  const view = new ForestJourney();
  walk.position = { ...gate, y: gate.y + 1 };
  walk.keys.add("ArrowDown");
  const sounds: string[] = [];
  for (let i = 0; i < 500 && walk.position.y < lake; i++) {
    const previous = walk.position.y;
    view.advance(walk, .04, 1 + i * .04, false, cue => {
      if (cue === "snow") return;
      const distance = walk.position.y - gate.y;
      expect(distance < 1260 || distance > 1720).toBeTruthy();
      if (cue !== "wind") sounds.push(cue);
    });
    if (walk.position.y <= previous) throw new Error("Freia stoppet på stien");
  }
  expect(view.phase).toBe("arriving");
  expect(sounds.length).toBeGreaterThanOrEqual(1);
  expect(sounds.length).toBeLessThanOrEqual(2);
});

test("skogslydene har lavt nivå og avtar før de slutter", () => {
  for (const cue of ["snap", "creak", "hollow", "skid"] as const) {
    const samples = new Float32Array(48000);
    forestSamples(samples, 48000, cue);
    const peak = (a: Float32Array) => a.reduce((p, x) => Math.max(p, Math.abs(x)), 0);
    expect(peak(samples)).toBeGreaterThan(.002);
    expect(peak(samples)).toBeLessThan(.15);
    expect(peak(samples.slice(-480))).toBeLessThan(.004);
  }
});

test("også på en senere tur kan skyggen krysse hele stien", () => {
  const rolls = [.2, .1, .3, .8];
  const pass = new ForestPass(true, () => rolls.shift()!);
  const advance = (dt: number) => pass.advance(gate.y + 940, dt, () => {});
  advance(0);
  advance(1.3);
  expect(pass.shadow).toEqual({ kind: "crossing", progress: .5 });
  advance(1.3);
  expect(pass.shadow).toBeUndefined();
});

test("hjemveien har en egen trekning og begge variantene, også etter et møte på vei ut", () => {
  for (const [roll, variant, expected] of [
    [.3499, .2, "glimpse"], [.1, .8, "crossing"], [.35, .2, undefined]
  ] as const) {
    const rolls = [.9, .1, .2, .2, roll, variant];
    const pass = new ForestPass(false, () => rolls.shift() ?? 0);
    const sounds: ForestSound[] = [];
    const step = (y: number, dt = .04) => pass.advance(y, dt, cue => sounds.push(cue));
    step(gate.y + 940);
    expect(pass.shadow?.kind).toBe("glimpse");
    step(lake - 5, 3);
    pass.beginReturn();
    step(gate.y + 1250);
    expect(pass.shadow).toBeUndefined();
    step(gate.y + 1210);
    expect(pass.shadow?.kind).toBe(expected);
    expect(pass.listen).toBe(expected ? 0 : undefined);
    step(gate.y + 1180, .7);
    expect(pass.inOpenSnow).toBe(Boolean(expected));
    step(gate.y + 1170, 2);
    pass.beginReturn();
    step(gate.y + 1400);
    step(gate.y + 1210);
    expect(pass.shadow).toBeUndefined();
    expect(sounds.filter(cue => cue === "snap")).toHaveLength(expected ? 2 : 1);
  }
});
