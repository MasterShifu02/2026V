import { expect, test } from "@playwright/test";
import { bites, dropAt, watchFrom, SnowRabbit } from "../src/planets/minner/map/rabbit/rabbit";
import { spots } from "../src/planets/minner/map/rabbit/spots";
import { canWalk, start, type Point } from "../src/planets/minner/map/world";

const fed = { carrot: "bag", rabbitFed: true } as const;
const near = { x: 792, y: 298 };

function advance(bunny: SnowRabbit, seconds: number, cat: Point, powered = true, moving = false) {
  for (let i = 0; i < seconds * 30; i++) bunny.advance(1 / 30, cat, moving, powered, fed);
}

function beforeVisit() {
  const bunny = new SnowRabbit(() => 0);
  advance(bunny, 29, start);
  return bunny;
}

test("kaninen bytter sted hvert 30.–60. sekund, også etter en lur", () => {
  for (const value of [0, .5, .9999]) {
    const bunny = new SnowRabbit(() => value);
    const seconds = 30 + Math.round(value * 30);
    advance(bunny, seconds - 1, start);
    expect(bunny.phase).toBe("hidden");
    advance(bunny, 1.5, start);
    expect(bunny.phase).toBe("peek");
    const first = bunny.spot;
    bunny.hide();
    advance(bunny, seconds - 1, start);
    expect(bunny.phase).toBe("hidden");
    advance(bunny, 1, start);
    expect(bunny.phase).toBe("peek");
    expect(bunny.spot).not.toBe(first);
  }
});

test("Freia kan møte kaninen på alle stedene, og den finner veien hjem", () => {
  const meetingPlaces = [near, { x: 439, y: 324 }, { x: 337, y: 610 }, { x: 858, y: 789 }, { x: 712, y: 967 }];
  expect(meetingPlaces).toHaveLength(spots.length);
  for (const [i, spot] of spots.entries()) {
    const cat = meetingPlaces[i];
    for (const point of [spot.rest, ...spot.bold, cat]) {
      expect(canWalk(point), JSON.stringify(point)).toBe(true);
    }
    const bunny = new SnowRabbit(() => (i + .5) / spots.length);
    advance(bunny, 30 + (i + .5) * 30 / spots.length + 6, start);
    expect(bunny.spot).toBe(spot);
    advance(bunny, 5.5, cat);
    expect(bunny.phase, JSON.stringify(cat)).toBe("friends");
    advance(bunny, 7, cat);
    expect(bunny.phase).toBe("hidden");
    expect(bunny.position).toEqual(spot.den);
  }
});

test("synlige steder prioriteres og kaninen unngår steder der Freia står", () => {
  const bunny = beforeVisit();
  for (let i = 0; i < 40; i++) bunny.advance(1 / 30, start, false, true, fed, 250, 100);
  expect(bunny.spot.rest.x).toBeLessThan(350);
  const cautious = beforeVisit();
  advance(cautious, 1.5, spots[0].edge);
  expect(cautious.spot).not.toBe(spots[0]);
});

test("snøkaninen titter frem, vasker seg og etterlater spor som snør igjen", () => {
  const bunny = beforeVisit();
  const phases = new Set<string>();
  let mostPrints = 0;
  for (let i = 0; i < 30 * 22; i++) {
    bunny.advance(1 / 30, start, false, false, fed);
    phases.add(bunny.phase);
    mostPrints = Math.max(mostPrints, bunny.prints.length);
  }
  expect([...phases]).toEqual(["hidden", "peek", "explore", "wash", "rest", "retreat"]);
  expect(mostPrints).toBeGreaterThan(2);
  advance(bunny, 8, start, false);
  expect(bunny.phase).toBe("hidden");
  expect(bunny.prints).toHaveLength(0);
});

test("kaninen er forsiktigere før strømmen kommer tilbake", () => {
  const shy = beforeVisit();
  const bold = beforeVisit();
  advance(shy, 6, start, false);
  advance(bold, 6, start);
  expect(shy.position.x).toBeGreaterThan(bold.position.x);
  expect(canWalk(near)).toBe(true);
  for (const bunny of [shy, bold]) {
    expect(bunny.position.x).toBeGreaterThan(770);
    expect(bunny.position.y).toBeLessThan(320);
    expect(canWalk(bunny.position)).toBe(true);
  }
  advance(shy, 3, near, false);
  advance(bold, 3, near);
  expect(shy.phase).toBe("listen");
  expect(bold.phase).toBe("approach");
  // From its perch by the rocks the shy rabbit needs one more hop.
  advance(shy, 3.5, near, false);
  advance(bold, 2, near);
  expect(shy.phase).toBe("friends");
  expect(bold.phase).toBe("friends");
  expect(bold.position).toEqual(shy.position);
});

test("kaninen trekker seg unna når Freia kommer for nær eller beveger seg under et hopp", () => {
  const bunny = beforeVisit();
  advance(bunny, 6, start);
  const close = { x: bunny.position.x - 44, y: bunny.position.y };
  advance(bunny, .1, close);
  expect(bunny.phase).toBe("retreat");
  advance(bunny, 3, close);
  expect(bunny.phase).toBe("hidden");

  const interrupted = beforeVisit();
  advance(interrupted, 6, start);
  advance(interrupted, 2.5, near);
  advance(interrupted, .1, near, true, true);
  advance(interrupted, 2, near);
  expect(interrupted.phase).toBe("listen");
  advance(interrupted, 1, near);
  expect(interrupted.flight).toBeGreaterThan(0);
  advance(interrupted, 1 / 30, near, true, true);
  advance(interrupted, .4, near);
  expect(interrupted.phase).toBe("retreat");
});

test("første måltid krever gulrot og Freia i nærheten, også etter et avbrudd", () => {
  const bunny = new SnowRabbit(() => 0);
  const pending = { carrot: "snow", rabbitFed: false } as const;
  expect(canWalk(dropAt) && canWalk(watchFrom)).toBe(true);
  for (const carrot of ["bag", "carried"] as const) {
    for (let i = 0; i < 2100; i++) {
      bunny.advance(1 / 30, watchFrom, false, true, { carrot, rabbitFed: false });
      expect(bunny.phase).toBe("hidden");
    }
  }
  for (let i = 0; i < 180; i++) bunny.advance(1 / 30, watchFrom, false, false, pending);
  expect(bunny.phase).toBe("eat");
  bunny.advance(1 / 30, start, true, false, pending);
  expect(bunny.phase).toBe("hidden");
  const events = [];
  for (let i = 0; i < 300; i++) {
    const result = bunny.advance(1 / 30, watchFrom, false, false, pending);
    if (result) events.push(result);
    if (result === "fed") break;
  }
  expect(events).toEqual([...Array(bites).fill("bite"), "fed"]);
  advance(bunny, 2.6, watchFrom);
  expect(bunny.phase).toBe("friends");
  advance(bunny, 26, watchFrom);
  expect(bunny.phase).toBe("hidden");
  advance(bunny, 2, watchFrom);
  expect(bunny.phase).toBe("peek");
});
