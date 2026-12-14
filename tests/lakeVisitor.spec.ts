import { expect, test } from "@playwright/test";
import { IceStory, lakeGust, question } from "../src/planets/minner/map/forest/iceStory";
import { WinterWind } from "../src/planets/minner/map/wind";
import { ForestJourney } from "../src/planets/minner/map/forest/journey";
import { lake, gate } from "../src/planets/minner/map/forest/trail";
import { Walk } from "../src/planets/minner/map/walk";

test("rådyret venter på lappen, isteksten og et rolig øyeblikk", () => {
  const story = new IceStory();
  story.reading = true;
  story.advance(50);
  expect(story.visitor).toBeUndefined();
  story.closeReceipt(false, .5, () => 0);
  expect(story.age).toBe(0);
  story.advance(9.75);
  expect(story.message).toBe(question);
  expect(story.visitor).toBeUndefined();
  story.advance(.25);
  expect(story.message).toBe("");
  expect(story.visitor).toBe(0);
  story.advance(3);
  story.reading = true;
  story.advance(12);
  story.closeReceipt(false, .5);
  expect(story.visitor).toBe(3);
  story.advance(9);
  story.closeReceipt(false, .5);
  story.advance(20);
  expect(story.visitor).toBeUndefined();
});

test("første møte er garantert, senere besøk har én trekning på 50 prosent", () => {
  for (const [seen, roll, appears] of [[false, 1, true], [true, .499, true], [true, .5, false]] as const) {
    const story = new IceStory();
    story.advance(100);
    expect(story.visitor).toBeUndefined();
    story.closeReceipt(seen, .5, () => roll);
    story.advance(9.75);
    story.closeReceipt(seen, .5, () => 0);
    expect(story.visitor).toBeUndefined();
    story.advance(5.25);
    expect(story.visitor !== undefined).toBe(appears);
  }
});

test("ventetiden er 10–15 sekunder også når lappen leses før skriften vises", () => {
  for (const roll of [0, .5, 1]) {
    const story = new IceStory();
    story.closeReceipt(false, .5, () => roll);
    story.advance(10 + 5 * roll - .25);
    expect(story.message).toBe(question);
    expect(story.visitor).toBeUndefined();
    story.advance(.25);
    expect(story.message).toBe("");
    expect(story.visitor).toBe(0);
  }
});

test("redusert bevegelse er stille og turen avsluttes når Freia går", () => {
  const view = new ForestJourney();
  const walk = new Walk();
  walk.position = { x: gate.x, y: lake };
  const cues: string[] = [];
  const run = (seconds: number, reduced = false) => {
    for (let i = 0; i < seconds * 25; i++) {
      view.advance(walk, .04, view.elapsed, reduced, cue => {
        if (cue === "skid" || cue === "gust") cues.push(cue);
      });
    }
  };
  run(1, true);
  view.ice.closeReceipt(false, .5, () => 0);
  run(30, true);
  expect(cues).toEqual([]);
  expect(view.ice.visitor).toBeUndefined();
  run(17);
  expect(cues).toEqual(["skid", "gust", "skid"]);
  walk.keys.add("ArrowUp");
  run(1, true);
  walk.keys.clear();
  walk.position = { x: gate.x, y: lake };
  run(1, true);
  run(25);
  expect(view.ice.visitor).toBeUndefined();
  expect(cues).toHaveLength(3);
});

test("vinden tar tak før kalven sklir og lar snøen falle rett ned igjen", () => {
  const wind = new WinterWind(() => .5);
  expect(lakeGust(2.8)).toBe(0);
  expect(lakeGust(3.7)).toBeGreaterThan(0);
  expect(lakeGust(4)).toBe(1);
  wind.advance(.05, lakeGust(4));
  const blown = wind.travel;
  expect(blown).toBeGreaterThan(0);
  wind.advance(.05, lakeGust(5.9));
  expect(wind.travel).toBe(blown);
});

test("bare utreisen tar lengre tid på bred skjerm, og Freia blunker etterpå", () => {
  const phone = new IceStory();
  const desktop = new IceStory();
  const advance = (dt: number) => [phone, desktop].forEach(story => story.advance(dt));
  advance(30);
  phone.closeReceipt(false, .5, () => 0);
  desktop.closeReceipt(false, 1.8, () => 0);
  advance(14);
  expect(phone.visitor).toBe(4);
  expect(desktop.visitor).toBe(4);
  advance(1.8);
  expect(phone.visitor).toBeCloseTo(5.8);
  expect(desktop.visitor).toBeCloseTo(5);
  advance(1.8);
  expect(phone.visitor).toBeUndefined();
  expect(desktop.visitor).toBeCloseTo(6);
  advance(1.5);
  expect(desktop.visitor).toBeUndefined();
});
