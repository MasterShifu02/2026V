import { expect, test, type Page } from "@playwright/test";
import { newSave } from "../src/shared/storage/schema";
import { readSave } from "./save";
import { route } from "../src/planets/minner/map/path";
import { snowmanStop } from "../src/planets/minner/map/snowman";
import { dropAt } from "../src/planets/minner/map/rabbit/rabbit";
import { places, start, world } from "../src/planets/minner/map/world";
import { drawer, furnishings, floorRoute } from "../src/planets/minner/map/workshop/floor";

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

async function enter(page: Page, carrot: boolean, powered = true, stage = 0) {
  const save = newSave();
  save.universe = { entered: true, prelude: true, ticket: true };
  save.settings.paused = true;
  save.minner.gift = true;
  save.minner.power = powered;
  save.minner.snowman = stage;
  save.minner.carrot = carrot ? "carried" : "bag";
  await page.addInitScript(data => {
    sessionStorage.setItem("ani_site_access", "granted");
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

test("tre byggetrinn lagres med strøm og en manglende nese gir ingen gaver", async ({ page }) => {
  await enter(page, false);
  const man = page.locator(".winter__snowman");
  for (const stage of [1, 2, 3]) {
    await man.click();
    await expect(man).toHaveAttribute("data-stage", String(stage), { timeout: 9500 });
  }
  await man.click();
  const hint = page.getByText("Mangler nese", { exact: true });
  await expect(hint).toBeInViewport({ ratio: .99 });
  await expect(hint).toHaveCount(0);
  await expect.poll(async () => (await readSave(page)).minner.snowman).toBe(3);
  await page.reload();
  await wake(page);
  await expect(man).toHaveAttribute("data-stage", "3");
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
  test("én gulrot gir begge gavene uten å låse opp spilledåsen", async ({ page }) => {
    test.setTimeout(45000);
    await enter(page, true);
    await approach(page);
    const man = page.locator(".winter__snowman");
    for (const stage of [1, 2, 3, 4]) {
      await man.tap();
      await expect(man).toHaveAttribute("data-stage", String(stage), { timeout: 9500 });
      await expect.poll(async () => (await readSave(page)).minner.carrot).toBe(stage < 4 ? "carried" : "bag");
    }
    await expect(page.getByText("Mangler nese")).toHaveCount(0);
    const gifts = page.getByRole("dialog", { name: "Gaver fra Olaf" });
    await expect(gifts).toBeVisible();
    await expect(gifts.locator("q")).toHaveText("Woow! You are worth melting for.");
    await expect(gifts).toContainText("Messingnøkkel (skuff)");
    await expect(gifts).toContainText("Magisk snøfnugg (snøklode)");
    await button(page, "Mjeeo").tap();
    await expect(gifts).toHaveCount(0);
    await page.reload();
    await wake(page);
    await expect(man).toHaveAttribute("data-stage", "4");
    await button(page, "Huset").tap();
    await button(page, "Gå inn i huset").tap({ timeout: 10000 });
    await button(page, "Snøkulen").tap();
    await expect.poll(async () => (await readSave(page)).minner.globeAwake).toBe(true);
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
      drawerUnlocked: true, globeAwake: true, snowman: 4, carrot: "bag", key: false, unlocked: false, rabbitFed: false
    });
  });
});
