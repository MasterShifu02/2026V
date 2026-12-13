import { expect, test } from "@playwright/test";
import { BranchSnow, reachableBranches, shakeTime } from "../src/planets/minner/map/branchSnow";
import { route } from "../src/planets/minner/map/path";
import { start, type Point } from "../src/planets/minner/map/world";

function advance(snow: BranchSnow, seconds: number, cat: Point, idle = true) {
  for (let i = 0; i < seconds * 30; i++) snow.advance(1 / 30, cat, idle);
}

test("Freia kan gå under granene, få snø på hodet og riste den av", () => {
  for (const { tip, ground } of reachableBranches) {
    expect(route(start, ground).length, JSON.stringify(ground)).toBeGreaterThan(0);
    const snow = new BranchSnow();
    advance(snow, 1, ground);
    expect(snow.drop).toBeUndefined();
    advance(snow, .5, ground);
    expect(snow.drop?.tip).toBe(tip);
    expect(snow.drop?.reaction).toBeUndefined();
    advance(snow, 1, ground);
    expect(snow.drop?.hit).toBe(true);
    advance(snow, shakeTime, ground);
    expect(snow.drop?.reaction).toBeGreaterThanOrEqual(shakeTime);
    advance(snow, 1, ground);
    expect(snow.drop).toBeUndefined();
    advance(snow, 8, ground);
    expect(snow.drop).toBeUndefined();
  }
});

test("snøen følger ikke etter Freia når hun går unna", () => {
  const { ground } = reachableBranches[0];
  const snow = new BranchSnow();
  advance(snow, 1.5, ground);
  advance(snow, 1.1, start);
  expect(snow.drop?.ground).toEqual(ground);
  expect(snow.drop?.hit).toBe(false);
  advance(snow, .3, ground);
  expect(snow.drop?.hit).toBe(false);
  advance(snow, 1, ground);
  expect(snow.drop).toBeUndefined();
});

test("bevegelse og kos går alltid foran et snødryss", () => {
  const { ground } = reachableBranches[1];
  const snow = new BranchSnow();
  advance(snow, 3, ground, false);
  expect(snow.drop).toBeUndefined();
  advance(snow, 2.5, ground);
  expect(snow.drop?.hit).toBe(true);
  advance(snow, 1 / 30, ground, false);
  expect(snow.drop).toBeUndefined();
});

test("snø drysser fra ulike synlige grener også når Freia er på stien", () => {
  const snow = new BranchSnow(() => 0);
  const tips = new Set<Point>();
  for (let i = 0; i < 30 * 24; i++) {
    snow.advance(1 / 30, start, true, 180, 180);
    if (snow.drop) tips.add(snow.drop.tip);
  }
  expect(tips.size).toBe(2);
  for (const tip of tips) expect(tip.x).toBeLessThan(360);
});
