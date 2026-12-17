import { expect, test, type Page } from "@playwright/test";
import { clearFloor, enterWorkshop, entrance, floorRoute, furnishings, nearest, room } from "../src/planets/minner/map/workshop/floor";

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

async function enterHouse(page: Page) {
  await page.addInitScript(() => {
    sessionStorage.setItem("ani_site_access", "granted");
    sessionStorage.setItem("ani_escape_ticket_granted", "granted");
    localStorage.setItem("ani_music_paused", "true");
    localStorage.setItem("ani_minner_freia_gift", "opened");
    localStorage.setItem("ani_minner_power", "restored");
  });
  await page.goto("minner/vinterkart");
  for (const name of ["Vekk Freia", "Vekk Freia", "Huset", "Gå inn i huset"]) {
    await button(page, name).click();
  }
  await expect(page.locator(".workshop canvas")).toBeVisible();
}

test("Freia kommer fra hvert stopp til alle de andre uten å krysse møblene", () => {
  const starts = [entrance, ...furnishings.map(item => item.stop)];
  for (const item of furnishings) {
    expect(nearest(item.stop)).toBe(item);
    for (const from of starts) {
      const path = floorRoute(from, item.stop);
      expect(path[path.length - 1], item.name).toEqual(item.stop);
      let point = from;
      for (const next of path) {
        expect(clearFloor(point, next), item.name).toBe(true);
        point = next;
      }
    }
  }
  for (const point of [{ x: 708, y: 330 }, { x: 1098, y: 385 }, { x: 1044, y: 563 }, { x: 137, y: 685 }]) {
    expect(floorRoute(entrance, point)).toEqual([]);
  }
});

test("piltastene avbryter et besøk og Freia setter ingen snøspor på parketten", () => {
  const cat = enterWorkshop();
  let arrived = false;
  cat.go({ x: 914, y: 359 }, undefined, () => { arrived = true; });
  cat.advance(.05, 0);
  cat.keys.add("ArrowRight");
  for (let i = 1; i <= 80; i++) cat.advance(.05, i * .05);
  expect(cat.position.x).toBeGreaterThan(entrance.x);
  expect(cat.position.x).toBeLessThan(811); // lantern
  expect(cat.path).toEqual([]);
  expect(cat.prints).toEqual([]);
  expect(arrived).toBe(false);
});

test("rommet er sentrert mot svart, og bare dørmatta fører tilbake til trappa", async ({ page }) => {
  await enterHouse(page);
  const scene = page.locator(".workshop__scene");
  await expect(page.locator(".workshop")).toHaveCSS("background-color", "rgb(0, 0, 0)");
  expect(await page.locator(".workshop__art").evaluate((img: HTMLImageElement) =>
    ({ width: img.naturalWidth, height: img.naturalHeight }))).toEqual(room);
  for (const [width, height] of [[1280, 720], [1024, 768], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    const bounds = (await scene.boundingBox())!;
    expect(bounds.width / bounds.height).toBeCloseTo(room.width / room.height, 3);
    expect(bounds.width + 2 * bounds.x).toBeCloseTo(width, 0);
    expect(bounds.height + 2 * bounds.y).toBeCloseTo(height, 0);
    expect(Math.max(bounds.width / width, bounds.height / height)).toBeCloseTo(1);
    expect(Math.max(bounds.x, bounds.y)).toBeGreaterThan(0);
  }
  await expect(page.locator(".winter__stage, .workshop header, .workshop footer, dialog")).toHaveCount(0);
  await expect(page.locator(".universe-return-button")).toBeHidden();
  await expect(page.locator(".workshop__item")).toHaveCount(7);
  await expect(page.locator(".workshop__item")).toHaveText(Array(7).fill(""));
  await expect(button(page, "Gå til spilledåsen")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(scene).toBeVisible();
  await button(page, "Adis uferdige dagbok").click();
  await expect(button(page, "Adis uferdige dagbok")).toHaveAttribute("data-near", "true");
  await page.keyboard.press("e");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await button(page, "Gå ut i snøen").click();
  await expect(button(page, "Gå inn i huset")).toBeVisible();
  await button(page, "Gå inn i huset").click();
  await expect(button(page, "Gå ut i snøen")).toBeVisible();
  await page.keyboard.down("ArrowDown");
  await expect(scene).toHaveCount(0);
  await page.keyboard.up("ArrowDown");
  await expect(page.locator(".winter__stage")).toBeVisible();
});

test.describe("berøring i verkstedet", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: "reduce" });

  test("Freia følger gulvet til bildet og platespilleren uten zoom eller merkelapper", async ({ page }) => {
    await enterHouse(page);
    const cat = button(page, "Klapp Freia");
    const door = button(page, "Gå ut i snøen");
    await expect(cat).toBeInViewport({ ratio: .99 });
    await expect(door).toBeInViewport({ ratio: .99 });
    await expect(button(page, "Forstørr")).toHaveCount(0);
    for (const name of ["Snøkulen", "Bildet i vinduskarmen", "Adis platespiller"]) {
      const object = button(page, name);
      await object.tap();
      await expect(object).toHaveAttribute("data-near", "true");
      await expect(object).toBeInViewport({ ratio: .95 });
      await expect(page.locator("dialog")).toHaveCount(0);
      await expect(cat).toBeInViewport({ ratio: .99 });
    }
    await page.setViewportSize({ width: 844, height: 390 });
    await expect(cat).toBeInViewport({ ratio: .99 });
    await button(page, "Bildepuslespill").tap();
    await expect(page.getByRole("group", { name: "Bildepuslespill" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(door).toBeInViewport();
    await door.tap();
    await expect(button(page, "Gå inn i huset")).toBeVisible();
  });
});
