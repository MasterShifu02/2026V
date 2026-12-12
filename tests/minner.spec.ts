import { expect, test, type Page } from "@playwright/test";
import { Walk } from "../src/planets/minner/map/walk";
import { canWalk, clearLine, places, start, track, world } from "../src/planets/minner/map/world";
import { onTrain, trainAngle, tripDuration } from "../src/planets/minner/map/train";

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

async function enter(page: Page) {
  // The full code, quiz and ticket flow is covered by journey.spec.ts.
  await page.addInitScript(() => {
    sessionStorage.setItem("ani_site_access", "granted");
    sessionStorage.setItem("ani_escape_ticket_granted", "granted");
    localStorage.setItem("ani_music_paused", "true");
  });
  await page.goto("minner");
  await button(page, "Utforsk Minner").click();
  await expect(page).toHaveURL(/\/minner\/vinterkart$/);
  await expect(button(page, "Slik spiller du")).toBeVisible();
}

test("alle stopp kan nås fra hverandre uten å krysse spor, lykter eller skog", () => {
  const points = [start, ...Object.values(places).map(place => place.stop)];
  for (const from of points) {
    for (const to of points) {
      if (from === to) continue;
      const cat = new Walk();
      cat.position = from;
      expect(cat.go(to)).toBe(true);
      let legal = true;
      for (let frame = 0; frame < 360 && cat.path.length; frame++) {
        const previous = cat.position;
        cat.advance(1 / 60, frame / 60);
        legal &&= canWalk(cat.position) && clearLine(previous, cat.position);
      }
      expect(legal).toBe(true);
      expect(cat.position).toEqual(to);
    }
  }
  expect(clearLine({ x: 440, y: 780 }, start)).toBe(false);
  expect(clearLine(places.house.stop, places.train.stop)).toBe(false);
});

test("et nytt mål og tastaturet kan avbryte en rute, og skinnene sperrer i begge tilfeller", () => {
  const cat = new Walk();
  expect(cat.go(places.box.stop)).toBe(true);
  cat.advance(.05, 1);
  expect(cat.go(places.house.stop)).toBe(true);
  cat.keys.add("KeyW");
  for (let i = 0; i < 80; i++) cat.advance(.05, 1 + i * .05);
  expect(cat.path).toEqual([]);
  expect(cat.position.y).toBeLessThan(start.y);
  expect(cat.position.y).toBeGreaterThan(track.y + track.ry);
  expect(cat.go(track)).toBe(false);
  cat.advance(0, 12);
  expect(cat.prints).toHaveLength(0);
});

test("lokomotivet kan velges hele runden og stopper ved perrongen", () => {
  for (let tick = 0; tick <= 100; tick++) {
    const angle = trainAngle(tripDuration * tick / 100);
    const point = { x: track.x + track.rx * Math.cos(angle), y: track.y + track.ry * Math.sin(angle) - 30 };
    expect(onTrain(point, angle)).toBe(true);
    expect(onTrain(track, angle)).toBe(false);
  }
  expect(trainAngle(tripDuration) - trainAngle(0)).toBeCloseTo(2 * Math.PI);
  expect(trainAngle(2 * tripDuration)).toBe(trainAngle(tripDuration));
});

test("Ani kan gå til toget, sende det av sted og besøke huset uten å miste posisjonen", async ({ page }) => {
  await enter(page);
  const rect = (await page.locator(".winter__stage").boundingBox())!;
  const click = (x: number, y: number) => page.mouse.click(
    rect.x + x / world.width * rect.width, rect.y + y / world.height * rect.height
  );
  await click(590, 715);
  await button(page, "Besøk perrongen").click();
  await button(page, "Kjør en runde").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.keyboard.press("e");
  await expect(page.getByRole("dialog")).toContainText("ute på tur");
  await page.keyboard.press("Escape");
  await button(page, "Huset").click();
  await expect(button(page, "Gå inn i huset")).toBeVisible({ timeout: 9000 });
  await button(page, "Huset").click();
  await button(page, "Se hele bildet").click();
  await expect(button(page, "Vis brikkene")).toBeVisible();
  await button(page, "Tilbake til kartet").click();
  await expect(button(page, "Gå inn i huset")).toBeVisible();
  await click(270, 525);
  await expect(button(page, "Gå inn i huset")).toHaveCount(0);
  await button(page, "Slik spiller du").click();
  await expect(page.getByRole("dialog")).toContainText("piltastene");
  await button(page, "Lukk").click();
  await page.reload();
  await expect(button(page, "Huset")).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("ani_music_paused"))).toBe("true");
  await button(page, "Tilbake til universet").click();
  await expect(page).toHaveURL(/\/univers$/);
});

test.describe("berøring", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: "reduce" });

  test("kameraet følger katten til spilledåsen og tilbake fra kanten", async ({ page }) => {
    await enter(page);
    const stage = page.locator(".winter__stage");
    const before = (await stage.boundingBox())!;
    await button(page, "Spilledåsen").tap();
    await expect(button(page, "Åpne spilledåsen")).toBeVisible({ timeout: 8000 });
    expect((await stage.boundingBox())!.x).toBeLessThan(before.x);
    await button(page, "Åpne spilledåsen").tap();
    await expect(page.getByRole("dialog")).toContainText("Dune");
    await button(page, "Lukk").tap();
    await expect(button(page, "Åpne spilledåsen")).toBeVisible();
    await button(page, "Huset").tap();
    await expect(button(page, "Gå inn i huset")).toBeVisible({ timeout: 8000 });
    await page.setViewportSize({ width: 844, height: 390 });
    await button(page, "Gå inn i huset").tap();
    await button(page, "Tilbake til kartet").tap();
    await expect(button(page, "Gå inn i huset")).toBeVisible();
  });
});
