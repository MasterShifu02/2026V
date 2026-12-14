import { expect, test, type Page } from "@playwright/test";
import { seatY } from "../src/planets/minner/map/forest/lake";
import { ForestJourney } from "../src/planets/minner/map/forest/journey";
import { clearingTarget, gate, lake, trailX, trailTarget, snowDepth } from "../src/planets/minner/map/forest/trail";
import { Walk } from "../src/planets/minner/map/walk";
import { start } from "../src/planets/minner/map/world";
import { readSave } from "./save";

test("Freia bruker om lag femten sekunder gjennom snøen med piltast eller trykk", () => {
  for (const keyboard of [true, false]) {
    const walk = new Walk();
    if (keyboard) walk.keys.add("ArrowDown");
    else expect(walk.go(clearingTarget({ x: gate.x, y: 1100 }))).toBeTruthy();
    let frame = 0;
    while (walk.position.y < lake && frame < 1500) walk.advance(1 / 60, ++frame / 60);
    expect(frame / 60).toBeGreaterThan(14);
    expect(frame / 60).toBeLessThan(16.5);
    expect(walk.position.y).toBe(lake);
    expect(walk.go(trailTarget({ x: 400, y: 400 }, lake - 555, true))).toBeTruthy();
    for (let i = 0; i < 1500; i++) walk.advance(1 / 60, ++frame / 60);
    expect(walk.position).toEqual(start);
  }
});

test("Freia går saktere i dyp snø og kan snu ved kanten av stien", () => {
  const y = 2300;
  const x = trailX(y);
  expect(snowDepth(start)).toBe(0);
  const step = (offset: number) => {
    const walk = new Walk();
    walk.position = { x: x + offset, y };
    walk.keys.add("KeyS");
    walk.advance(.05, 1);
    const length = walk.position.y - y;
    walk.keys.clear();
    walk.keys.add("KeyW");
    walk.advance(.05, 1.05);
    expect(walk.position.y).toBeCloseTo(y);
    return length;
  };
  expect(step(80)).toBeLessThan(step(0));
  expect(step(0)).toBeLessThan(248 * .05);
});

test("ved redusert bevegelse ser Freia mot et stille nordlys uten zoom", () => {
  const view = new ForestJourney();
  const walk = new Walk();
  walk.position = { x: gate.x, y: lake };
  view.advance(walk, .016, 1, true, () => {});
  expect(view.amount).toBe(1);
  expect(walk.position.y - view.scroll + view.lift).toBeCloseTo(seatY);
  expect(walk.facing).toBe("north");
  walk.keys.add("ArrowUp");
  walk.advance(.016, 2);
  view.advance(walk, .016, 2, true, () => {});
  expect(view.amount).toBe(0);
});

async function wake(page: Page, power = false) {
  await page.addInitScript(powered => {
    sessionStorage.setItem("ani_site_access", "granted");
    sessionStorage.setItem("ani_escape_ticket_granted", "granted");
    localStorage.setItem("ani_music_paused", "true");
    localStorage.setItem("ani_minner_freia_gift", "opened");
    if (powered) localStorage.setItem("ani_minner_power", "restored");
  }, power);
  await page.goto("minner/vinterkart");
  const box = page.getByRole("button", { name: "Vekk Freia" });
  await box.click();
  await box.click();
  await expect(page.getByRole("button", { name: "Klapp Freia" })).toBeVisible();
}

test("lysningen avlastes mens toget går alene, og Freia kan snu på stien", async ({ page }) => {
  await wake(page, true);
  const stage = page.locator(".winter__stage");
  const forest = page.locator(".winter__forest");
  await expect(forest).toHaveCount(0);
  await page.getByRole("button", { name: "Toget", exact: true }).click();
  await page.getByRole("button", { name: "Besøk perrongen" }).click();
  await page.getByRole("button", { name: "Kjør en runde" }).click();
  await page.keyboard.down("ArrowDown");
  await expect(forest).toBeVisible();
  await page.keyboard.up("ArrowDown");
  await expect(stage).toHaveCount(0);
  await page.keyboard.down("ArrowUp");
  await expect(stage).toBeVisible();
  await page.keyboard.up("ArrowUp");
  await expect(forest).toHaveCount(0);
  await expect(page.locator(".winter")).toHaveAttribute("data-phase", "alone");
  await expect(page.getByRole("button", { name: "Klapp Freia" })).toBeVisible();
});

test.describe("på mobil", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
  test("nordlys uten strøm, kos ved vannet og retur uten å endre lagringen", async ({ page }) => {
    test.setTimeout(85000);
    await wake(page);
    const before = await readSave(page);
    const forest = page.locator(".winter__forest");
    await page.touchscreen.tap(242, 823);
    await expect(forest).toHaveAttribute("data-view", "lake", { timeout: 36000 });
    await expect(page.locator(".winter__stage")).toHaveCount(0);
    const cat = page.getByRole("button", { name: "Klapp Freia" });
    await expect.poll(async () => (await cat.boundingBox())!.y, { timeout: 7000 }).toBeGreaterThan(600);
    await cat.tap();
    await cat.tap();
    await cat.tap();
    await expect(cat).toHaveAttribute("data-rolling", "");
    const slip = page.getByRole("button", { name: "Åpne lappen på benken" });
    const receipt = page.getByRole("dialog", { name: "Kvittering fra SPAR" });
    await slip.tap();
    await expect(receipt).toBeVisible();
    await expect(receipt.locator("tbody th")).toHaveText([
      "Potetgull", "Smågodt", "Is", "Lion", "Biller", "Fanta Exotic", "Urge", "Pepsi", "Solo"
    ]);
    await expect(receipt.locator("tfoot td")).toHaveText("270,10");
    await expect(receipt).toContainText("I'd walk a thousand miles with you. But SPAR is closer. ♡");
    await expect(forest.locator(".hike-ice")).toHaveCSS("animation-play-state", "paused");
    await page.keyboard.down("ArrowUp");
    await page.keyboard.up("ArrowUp");
    await page.keyboard.press("Escape");
    await expect(receipt).toHaveCount(0);
    await expect(forest).toHaveAttribute("data-view", "lake");
    const question = forest.getByText("wanna go for a hike?");
    await expect(question).toHaveCount(1, { timeout: 11000 });
    const ice = forest.locator(".hike-ice");
    await expect(ice).toHaveCSS("animation-delay", "8s");
    await expect(ice.locator("path").first()).toHaveCSS("animation-name", "none");
    const bounds = (await ice.boundingBox())!;
    expect(bounds.y).toBeGreaterThan(844 * .52);
    expect(bounds.y + bounds.height).toBeLessThan(844 * .70);
    await expect(question).toHaveCount(0, { timeout: 16000 });
    await slip.tap();
    await receipt.getByRole("button", { name: "Lukk kvitteringen" }).tap();
    await expect(question).toHaveCount(0);
    await page.touchscreen.tap(192, 350);
    await expect(forest).toHaveAttribute("data-view", "trail");
    await expect(page.locator(".winter__stage")).toBeVisible({ timeout: 36000 });
    await expect(cat).toBeVisible();
    await expect(forest).toHaveCount(0);
    await expect(page.locator(".winter")).toHaveAttribute("data-phase", "dormant");
    expect((await readSave(page)).minner).toEqual(before.minner);
  });
});
