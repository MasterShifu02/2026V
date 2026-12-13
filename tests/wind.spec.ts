import { expect, test } from "@playwright/test";
import { WinterWind } from "../src/planets/minner/map/wind";

test("vindkast kommer gradvis fra begge retninger og snøen flyr ikke tilbake", () => {
  for (const value of [0, .999]) {
    const wind = new WinterWind(() => value);
    const direction = value < .5 ? -1 : 1;
    let peak = 0, biggestStep = 0, backwards = false;
    for (let i = 0; i < 600; i++) {
      const { strength, travel } = wind;
      wind.advance(1 / 30);
      if (i === 238) expect(wind.travel).toBe(0);
      peak = Math.max(peak, wind.strength * direction);
      biggestStep = Math.max(biggestStep, Math.abs(strength - wind.strength));
      if ((wind.travel - travel) * direction < 0) backwards = true;
    }
    expect(peak).toBeGreaterThan(.79);
    expect(peak).toBeLessThanOrEqual(1);
    expect(biggestStep).toBeLessThan(.05);
    expect(backwards).toBe(false);
    expect(wind.strength).toBe(0);
    const settled = wind.travel;
    for (let i = 0; i < 15 * 30; i++) wind.advance(1 / 30);
    expect(wind.travel).toBe(settled);
    for (let i = 0; i < 35 * 30; i++) wind.advance(1 / 30);
    expect(wind.travel * direction).toBeGreaterThan(settled * direction);
  }
});

test("vinden fører snøen like langt ved 20, 30 og 60 bilder i sekundet", () => {
  const distances = [20, 30, 60].map(fps => {
    const wind = new WinterWind(() => .7);
    for (let i = 0; i < 20 * fps; i++) wind.advance(1 / fps);
    return wind.travel;
  });
  expect(Math.max(...distances) - Math.min(...distances)).toBeLessThan(.1);
});
