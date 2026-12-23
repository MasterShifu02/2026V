import { expect, test, type Page } from "@playwright/test";
import { dance, finaleEnd, gifts, kicks, landing, takeoff } from "../src/planets/minner/map/snow/dance";
import { newSave } from "../src/shared/storage/schema";
import { readSave } from "./save";
import { route } from "../src/planets/minner/map/path";
import { snowmanStop } from "../src/planets/minner/map/snowman";
import { dropAt } from "../src/planets/minner/map/rabbit/rabbit";
import { places, start, world } from "../src/planets/minner/map/world";
import { drawer, furnishings, floorRoute } from "../src/planets/minner/map/workshop/floor";

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

async function enter(page: Page, carrot: boolean, powered = true, stage = 0, fed = false, parts = 0) {
  const save = newSave();
  save.universe = { entered: true };
  save.settings.paused = true;
  save.minner.gift = true;
  save.minner.power = powered;
  save.minner.snowman = stage;
  save.minner.rabbitFed = fed;
  save.minner.snowParts = parts;
  save.minner.carrot = carrot ? "carried" : "bag";
  await page.addInitScript(data => {
    localStorage.setItem("minner_guest_names", JSON.stringify({ creator: "Adi", recipient: "Ani", pet: "Freia" }));
    if (!localStorage.getItem("ani_2026_universe")) localStorage.setItem("ani_2026_universe", JSON.stringify(data));
  }, save);
  await page.goto("minner/vinterkart");
  await wake(page);
}

async function wake(page: Page) {
  await button(page, "Vekk Freia").click();
  await button(page, "Vekk Freia").click();
  await expect(button(page, "Klapp Freia")).toBeVisible();
}

test("Freia når snømannen og skuffen fra resten av kartet", () => {
  for (const p of [start, dropAt, ...Object.values(places).map(item => item.stop)]) {
    expect(route(p, snowmanStop).pop()).toEqual(snowmanStop);
  }
  for (const item of furnishings) expect(floorRoute(item.stop, drawer.stop).pop()).toEqual(drawer.stop);
});

test("Freia kan ikke starte på Olaf i mørket, selv med gulrot", async ({ page }) => {
  await enter(page, true, false);
  await expect(page.locator(".winter__snowman")).toHaveCount(0);
  expect((await readSave(page)).minner).toMatchObject({ snowman: 0, carrot: "carried" });
});

test("en ferdig Olaf fra en eldre lagring kan fortsatt hilse i mørket", async ({ page }) => {
  await enter(page, false, false, 4);
  await expect(button(page, "Hils på Olaf")).toBeVisible();
});

async function rollBall(page: Page, touch = false, partial = false) {
  const ball = button(page, "Rull snøballen");
  const full = button(page, "Stable snøballen");
  const bounds = (await ball.boundingBox({ timeout: 9000 }))!;
  const { width, height } = page.viewportSize()!;
  const finger = touch ? await page.context().newCDPSession(page) : undefined;
  const start = { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 };
  if (finger) await finger.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [start] });
  else {
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
  }
  // Sweep across the clear strip in front of the stack until the snow is packed.
  for (let i = 0; i < 12 && !await full.count(); i++) {
    const x = width * (i % 2 ? .22 : .78);
    const y = height * .72;
    if (finger) await finger.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y }] });
    else await page.mouse.move(x, y, { steps: 8 });
    if (partial) {
      await expect.poll(async () => (await readSave(page)).minner.snowRoll).toBeGreaterThan(0);
      break;
    }
    await full.waitFor({ timeout: 1600 }).catch(() => {});
  }
  if (!partial) {
    await expect(full).toBeVisible();
    const end = { x: width / 2, y: height * .39 };
    if (finger) await finger.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [end] });
    else await page.mouse.move(end.x, end.y);
  }
  if (finger) {
    await finger.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await finger.detach();
  } else await page.mouse.up();
}

async function stackBall(page: Page, stage: number) {
  await rollBall(page);
  await expect.poll(async () => (await readSave(page)).minner.snowman, { timeout: 9000 }).toBe(stage);
}

test("Freia kan bygge bunnen alene, men må få hjelp av kaninen", async ({ page }) => {
  test.setTimeout(45000);
  await enter(page, true);
  const man = page.locator(".winter__snowman");
  await man.click();
  await stackBall(page, 1);
  await expect(page.getByText("Det er for tungt for Freia alene.")).toBeVisible();
  await expect(button(page, "Rull snøballen")).toHaveCount(0);
  await button(page, "Til hagen").click();
  await expect(man).toHaveAttribute("data-stage", "1");
  await man.click();
  await expect(page.getByText("Det er for tungt for Freia alene.")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(man).toBeVisible();
  expect((await readSave(page)).minner).toMatchObject({ snowman: 1, carrot: "carried", rabbitFed: false });
});

test("tre byggetrinn lagres med strøm og en manglende nese gir ingen gaver", async ({ page }) => {
  test.setTimeout(85000);
  await enter(page, false, true, 0, true);
  const man = page.locator(".winter__snowman");
  await man.click();
  await expect(button(page, "Rull snøballen")).toBeVisible({ timeout: 9000 });
  const ball = button(page, "Rull snøballen");
  const before = await ball.boundingBox();
  await ball.click();
  await page.keyboard.press("e");
  await page.keyboard.down("ArrowLeft");
  await page.mouse.move(190, 540);
  await page.mouse.down();
  await page.mouse.move(490, 550, { steps: 20 });
  await page.mouse.up();
  await page.keyboard.up("ArrowLeft");
  expect(await ball.boundingBox()).toEqual(before);
  expect((await readSave(page)).minner.snowRoll).toBe(0);
  await stackBall(page, 1);
  await stackBall(page, 2);
  await stackBall(page, 3);
  await button(page, "Sett på venstre arm").dragTo(button(page, "Venstre arm"));
  await expect(button(page, "Venstre arm")).toHaveCount(0);
  await button(page, "Hår").click();
  await expect.poll(async () => (await readSave(page)).minner.snowParts).toBe(5);
  await button(page, "Tilbake til hagen").click();
  await man.click();
  await expect(button(page, "Høyre arm")).toBeVisible();
  await expect(button(page, "Venstre arm")).toHaveCount(0);
  for (const piece of ["Høyre arm", "Øverste knapp", "Midterste knapp", "Nederste knapp"]) {
    await button(page, piece).click();
  }
  await button(page, "Gulrotnese").click();
  const hint = page.getByText("Mangler nese", { exact: true });
  await expect(hint).toBeInViewport({ ratio: .99 });
  await expect(hint).toHaveCount(0);
  await expect.poll(async () => (await readSave(page)).minner.snowman).toBe(3);
  await page.reload();
  await wake(page);
  await expect(man).toHaveAttribute("data-stage", "3");
  await man.click();
  await expect(hint).toBeVisible({ timeout: 9000 });
  expect((await readSave(page)).minner).toMatchObject({ drawerUnlocked: false, globeAwake: false, key: false });
});

// Approach from the path. On a narrow screen Olaf starts just out of view.
async function approach(page: Page) {
  const stage = (await page.locator(".winter__stage").boundingBox())!;
  await page.touchscreen.tap(stage.x + 773 * stage.width / world.width, stage.y + 302 * stage.height / world.height);
  await expect(page.locator(".winter__snowman")).toBeInViewport({ ratio: .95, timeout: 9000 });
}

test.describe("snømannen på mobil", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: "reduce" });
  test("Mangler nese peker på nesen og holder seg på skjermen", async ({ page }) => {
    await enter(page, false, true, 3, true, 62);
    await approach(page);
    const man = page.locator(".winter__snowman");
    const hint = page.getByText("Mangler nese", { exact: true });
    const nose = button(page, "Gulrotnese");
    await man.tap();
    await button(page, "Sett på venstre arm").tap();
    await nose.tap();
    for (const [width, height] of [[390, 844], [844, 390], [320, 568]]) {
      await page.setViewportSize({ width, height });
      await expect(hint).toBeInViewport({ ratio: .99 });
      const label = (await hint.boundingBox())!;
      const spot = (await nose.boundingBox())!;
      expect(label.x + label.width).toBeLessThan(spot.x);
      expect(label.y + label.height / 2).toBeCloseTo(spot.y + spot.height / 2, 0);
    }
    await button(page, "Tilbake til hagen").tap();
    await man.tap();
    await expect(hint).toBeInViewport({ ratio: .99 });
    await expect(hint).toHaveCount(0);
  });

  test("rulling kan avbrytes og gjenopptas på telefon", async ({ page }) => {
    await enter(page, false, true, 1, true);
    await approach(page);
    const man = page.locator(".winter__snowman");
    await man.tap();
    await rollBall(page, true, true);
    await button(page, "Tilbake til hagen").tap();
    const progress = (await readSave(page)).minner.snowRoll;
    await man.tap();
    await expect(button(page, "Rull snøballen")).toBeVisible();
    expect((await readSave(page)).minner.snowRoll).toBeGreaterThanOrEqual(progress);
    await rollBall(page, true);
    await expect.poll(async () => (await readSave(page)).minner.snowman, { timeout: 9000 }).toBe(2);
    expect((await readSave(page)).minner.snowRoll).toBe(0);
  });

  test("én gulrot gir begge gavene uten å låse opp spilledåsen", async ({ page }) => {
    test.setTimeout(45000);
    await enter(page, true, true, 3, true);
    await approach(page);
    const man = page.locator(".winter__snowman");
    await man.tap();
    for (const piece of ["Venstre arm", "Høyre arm", "Sett på hår", "Øverste knapp", "Midterste knapp", "Nederste knapp"]) {
      await button(page, piece).tap();
    }
    await expect(button(page, "Gulrotnese")).toBeVisible();
    expect((await readSave(page)).minner.carrot).toBe("carried");
    await button(page, "Gulrotnese").tap();
    await expect.poll(async () => (await readSave(page)).minner.snowman).toBe(4);
    await expect(page.getByText("Mangler nese")).toHaveCount(0);
    const gifts = page.getByRole("dialog", { name: "Gaver fra Olaf" });
    await expect(gifts).toBeVisible();
    await expect(gifts.locator("q")).toHaveText("Woow! You are worth melting for.");
    await expect(gifts).toContainText("Messingnøkkel (skuff)");
    await expect(gifts).toContainText("Snøstjerne av Minner (snøklode)");
    await button(page, "Mjeeo").tap();
    await expect(gifts).toHaveCount(0);
    await page.reload();
    await wake(page);
    await expect(man).toHaveAttribute("data-stage", "4");
    await button(page, "Huset").tap();
    await button(page, "Gå inn i huset").tap({ timeout: 10000 });
    await button(page, "Snøkulen").tap();
    await expect.poll(async () => (await readSave(page)).minner.globeAwake).toBe(true);
    const globe = page.getByRole("dialog", { name: "Snøkulen" });
    await expect(globe).toBeVisible();
    await globe.getByRole("button", { name: "Lukk" }).tap();
    await expect(globe).toHaveCount(0);
    await button(page, "Den hemmelige skuffen").tap();
    await expect.poll(async () => (await readSave(page)).minner.drawerUnlocked).toBe(true);
    const drawerButton = button(page, "Den hemmelige skuffen");
    await expect(drawerButton).toHaveAttribute("aria-expanded", "true");
    const chocolate = page.getByRole("img", { name: "Freia Melkerull" });
    await expect(chocolate).toBeInViewport({ ratio: 1 });
    await drawerButton.tap();
    await expect(drawerButton).toHaveAttribute("aria-expanded", "false");
    await expect(chocolate).toBeHidden();
    await button(page, "Gå ut i snøen").tap();
    await expect(man).toBeAttached();
    await approach(page);
    await man.tap();
    await expect(gifts).toBeVisible();
    await button(page, "Mjeeo").tap();
    await expect.poll(async () => (await readSave(page)).minner).toMatchObject({
      drawerUnlocked: true, globeAwake: true, snowman: 4, carrot: "bag", key: false, unlocked: false, rabbitFed: true
    });
  });
});

test("nesen må treffe ansiktet før Olaf våkner", async ({ page }) => {
  await enter(page, true, true, 3, true, 63);
  await page.locator(".winter__snowman").click();
  const carrot = button(page, "Sett på gulrotnese");
  const target = button(page, "Gulrotnese");
  await carrot.dragTo(page.locator(".snow-field canvas"), { targetPosition: { x: 80, y: 170 } });
  await expect(carrot).toBeVisible();
  expect((await readSave(page)).minner).toMatchObject({ snowman: 3, carrot: "carried" });
  await carrot.dragTo(target);
  await expect(page.getByRole("dialog", { name: "Gaver fra Olaf" })).toBeVisible({ timeout: 9000 });
  expect((await readSave(page)).minner).toMatchObject({ snowman: 4, carrot: "bag" });
});

test("Olaf skifter fot, lander og bukker før gavevinduet åpnes", () => {
  const steps = kicks.map(at => dance(at + .19).kick);
  expect(steps.map(Math.sign)).toEqual([-1, 1, -1, 1]);
  expect(Math.abs(steps[2])).toBeGreaterThan(Math.abs(steps[0]));
  expect(dance((takeoff + landing) / 2).lift).toBeGreaterThan(0);
  expect(dance(landing).lift).toBe(0);
  for (const at of gifts) {
    expect(dance(at).bow).toBeGreaterThan(.8);
    expect(dance(at).lift).toBe(0);
  }
  expect(dance(finaleEnd).bow).toBe(0);
});

test("snøkulen tenner lysene før snøen smelter og lar Freia se minnet igjen", async ({ page }) => {
  await page.clock.install();
  await enter(page, false, true, 4, true, 63);
  await button(page, "Huset").click();
  await button(page, "Gå inn i huset").click();
  await button(page, "Snøkulen").click();

  const globe = page.getByRole("dialog", { name: "Snøkulen" });
  const screen = globe.locator("canvas");
  await expect(screen).toHaveCSS("opacity", "1");
  await button(page, "Pause").click();
  await page.clock.fastForward(51000);
  await expect(globe).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(screen).toBeInViewport({ ratio: .99 });
  await button(page, "Fortsett").click();
  await page.clock.runFor(100);

  // Sample the planet itself, excluding the gold base and the stars outside it.
  const colours = () => screen.evaluate((canvas: HTMLCanvasElement) => {
    const { width, height } = canvas;
    const size = Math.floor(Math.min(width * .438, height * .338));
    const pixels = canvas.getContext("2d")!.getImageData(width / 2 - size / 2, height * .407 - size / 2, size, size).data;
    let lights = 0, grass = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
      if (r > 180 && g > 100 && b < 120) lights++;
      if (g > 92 && g > r && g > b + 15) grass++;
    }
    return { lights, grass };
  });
  await page.clock.fastForward(7000);
  const cold = await colours();
  await page.clock.fastForward(6800);
  const lit = await colours();
  expect(lit.lights).toBeGreaterThan(cold.lights + 40);
  await page.clock.fastForward(7000);
  expect((await colours()).grass).toBeGreaterThan(lit.grass + 500);
  // The planet appears at 8 s. Snow finishes at 31.6 s, before lights dim at 32.25 s.
  await page.clock.fastForward(10700);
  const snowy = await colours();
  expect(snowy.grass).toBeLessThan(100);
  expect(snowy.lights).toBeGreaterThan(lit.lights / 2);
  await page.clock.fastForward(6600);
  const last = await colours();
  expect(last.lights).toBeLessThan(lit.lights / 3);
  expect(last.lights).toBeGreaterThan(0);
  await page.clock.fastForward(11000);
  await expect(globe).toHaveCount(0);
  await expect(button(page, "Snøkulen")).toHaveAttribute("data-near", "true");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.keyboard.press("e");
  await expect(screen).toHaveCSS("opacity", "1");
  await page.clock.fastForward(14500);
  expect((await colours()).lights).toBeGreaterThan(40);
  await page.keyboard.press("Escape");
  await expect(globe).toHaveCount(0);
  await expect(button(page, "Klapp Freia")).toBeVisible();
  expect((await readSave(page)).minner).toMatchObject({ globeAwake: true, drawerUnlocked: false, snowman: 4 });
});
