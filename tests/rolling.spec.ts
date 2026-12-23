import { expect, test } from "@playwright/test";
import { decode, newSave } from "../src/shared/storage/schema";
import { layers } from "../src/planets/minner/map/snow/stack";
import { Rolling, layout, stackTarget } from "../src/planets/minner/map/snow/rolling";

test("Ferdig hode i gamle spill beholder alle kvistene og knappene", () => {
  const save = newSave();
  save.minner.snowman = 3;
  Reflect.deleteProperty(save.minner, "snowRoll");
  Reflect.deleteProperty(save.minner, "snowParts");
  expect(decode(JSON.stringify(save))?.minner).toMatchObject({ snowRoll: 0, snowParts: 63, snowman: 3 });
});

test("Bare bevegelse gir snø, og Freia kan snu ved kanten", () => {
  const roll = new Rolling(layout(390, 844), 0, 0);
  roll.cat.keys.add("ArrowLeft");
  roll.stack();
  for (let i = 0; i < 90; i++) roll.advance(1 / 30);
  expect(roll.progress).toBe(0);
  roll.dragTo({ x: 0, y: 500 });
  for (let i = 0; i < 90; i++) roll.advance(1 / 30);
  const edge = roll.progress;
  expect(edge).toBeGreaterThan(0);
  for (let i = 0; i < 90; i++) roll.advance(1 / 30);
  expect(roll.progress).toBe(edge);
  roll.cat.keys.clear();
  roll.dragTo({ x: 310, y: 450 });
  for (let i = 0; i < 90; i++) roll.advance(1 / 30);
  expect(roll.progress).toBeGreaterThan(edge);
  roll.dragTo({ x: 220, y: 300 });
  roll.advance(1 / 30);
  roll.release();
  const stopped = roll.progress;
  for (let i = 0; i < 90; i++) roll.advance(1 / 30);
  expect(roll.progress).toBe(stopped);
  roll.resize(layout(844, 390));
  expect(roll.ball.x).toBeLessThan(roll.field.w);
  expect(roll.ball.y).toBeLessThan(roll.field.h);
});

test("Tre snøballer kan trilles og stables i begge skjermretninger", () => {
  for (const [width, height] of [[320, 568], [390, 844], [844, 390], [1280, 720], [1024, 768]]) {
    for (const stage of [0, 1, 2]) {
      const roll = new Rolling(layout(width, height), stage, 0);
      let frames = 0;
      while (!roll.full && frames++ < 650) {
        roll.dragTo({ x: (frames % 120 < 60 ? .8 : .2) * roll.field.w, y: roll.field.h * .72 });
        roll.advance(1 / 30);
      }
      expect(roll.full).toBe(true);
      expect(frames).toBeGreaterThan(90);
      roll.release();
      roll.stack();
      let stacked = false;
      for (let i = 0; i < 360 && !stacked; i++) stacked = roll.advance(1 / 30) === "stack";
      expect(stacked).toBe(true);
      expect(roll.radius).toBe(layers[stage].radius);
      expect(roll.lift(0).x).toBeCloseTo(roll.center.x);
      expect(roll.lift(0).y).toBeCloseTo(roll.center.y);
      expect(roll.lift(1)).toEqual(stackTarget(roll.field, stage));
      for (let frame = 0; frame <= 50; frame++) {
        const t = frame / 50;
        roll.gather(t);
        expect(roll.lift(t).y - roll.radius).toBeGreaterThan(0);
        for (let j = 0; j < stage; j++) {
          const { x, y } = stackTarget(roll.field, j);
          const foot = roll.cat.position;
          expect(Math.hypot(foot.x - x, foot.y - 38 - y)).toBeGreaterThan(layers[j].radius + 48);
        }
      }
    }
  }
});

test("En tung ball krever flere steg og lengre tid for samme avstand", () => {
  const distances = [0, 50, 100].map(progress => {
    const roll = new Rolling(layout(1280, 720), 0, progress);
    const start = roll.ball.x;
    roll.dragTo({ x: 950, y: roll.center.y });
    for (let i = 0; i < 60; i++) roll.advance(1 / 60);
    return { distance: roll.ball.x - start, steps: roll.cat.steps };
  });
  const [light, medium, heavy] = distances;
  expect(light.distance).toBeGreaterThan(medium.distance);
  expect(medium.distance).toBeGreaterThan(heavy.distance);
  expect(heavy.distance).toBeLessThan(light.distance * .55);
  expect(heavy.steps / heavy.distance).toBeGreaterThan(light.steps / light.distance);
});

test("Freia og ballen holdes utenfor stabelen også når hun snur", () => {
  for (const [w, h] of [[390, 844], [1280, 720]]) {
    for (const stage of [1, 2]) {
      const roll = new Rolling(layout(w, h), stage, 0);
      const bottom = stackTarget(roll.field, 0);
      let gap = Infinity;
      for (const dx of [0, 180, -180, 0, 140, -120]) {
        roll.dragTo({ x: bottom.x + dx, y: bottom.y });
        for (let i = 0; i < 180; i++) {
          roll.advance(1 / 60);
          for (let j = 0; j < stage; j++) {
            const { x, y } = stackTarget(roll.field, j);
            const foot = roll.cat.position;
            gap = Math.min(gap, Math.hypot(roll.center.x - x, roll.center.y - y) - roll.radius,
              Math.hypot(foot.x - x, foot.y - 38 - y) - 48);
          }
        }
      }
      expect(gap).toBeGreaterThanOrEqual(53);
    }
  }
});
