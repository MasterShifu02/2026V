import { expect, test, type Page } from "@playwright/test";
import { readSave } from "./save";
import { clearFloor, enterWorkshop, entrance, floorRoute, furnishings, nearest, room, yarnFits } from "../src/planets/minner/map/workshop/floor";
import { Yarn } from "../src/planets/minner/map/workshop/yarn";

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
  await expect(page.locator(".workshop canvas:not(.deck)")).toBeVisible();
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
  expect(cat.position.x).toBeLessThan(856); // glitter box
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
  await expect(page.locator(".workshop__item")).toHaveCount(furnishings.length);
  await expect(page.locator(".workshop__item")).toHaveText(Array(furnishings.length).fill(""));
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

test("plata snurrer mens Freia går, kan byttes og stopper ved pause og utgang", async ({ page }) => {
  await enterHouse(page);
  const deck = page.locator(".workshop__scene > .deck");
  const picture = () => deck.evaluate((c: HTMLCanvasElement) => c.toDataURL());
  const player = button(page, "Adis platespiller");
  await expect(deck).toHaveAttribute("data-playing", "false");
  await player.click();
  await expect(deck).toHaveAttribute("data-record", "La vie en rose");
  await expect(deck).toHaveAttribute("data-playing", "true");
  await expect(player).toHaveAttribute("data-near", "true");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect.poll(async () => (await readSave(page)).minner.hearthLit).toBe(true);
  await player.click();
  await expect(button(page, "Sett på pause La vie en rose")).toBeVisible();
  await expect(page.locator(".records__song")).toHaveText(["La vie en rose", "I Think They Call This Love", "Until I Found You"]);
  await button(page, "Spill I Think They Call This Love").click();
  await expect(deck).toHaveAttribute("data-record", "I Think They Call This Love");
  await expect(deck).toHaveAttribute("data-playing", "true");
  await button(page, "Lukk").click();
  const frame = await picture();
  await button(page, "Adis uferdige dagbok").click();
  await expect(button(page, "Adis uferdige dagbok")).toHaveAttribute("data-near", "true");
  await expect(deck).toHaveAttribute("data-playing", "true");
  await expect.poll(picture).not.toBe(frame);
  await player.click();
  await button(page, "Spill Until I Found You").click();
  await expect(deck).toHaveAttribute("data-record", "Until I Found You");
  await button(page, "Sett på pause Until I Found You").click();
  await expect(deck).toHaveAttribute("data-playing", "false");
  await button(page, "Spill Until I Found You").click();
  await expect(deck).toHaveAttribute("data-playing", "true");
  await page.keyboard.press("Escape");
  await button(page, "Gå ut i snøen").click();
  await button(page, "Gå inn i huset").click();
  await expect(deck).toHaveAttribute("data-playing", "false");
  await player.click();
  await expect(button(page, "Spill La vie en rose")).toBeVisible();
  await expect(deck).toHaveAttribute("data-playing", "false");
});

test.describe("berøring i verkstedet", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: "reduce" });

  test("glitterboksen står til høyre for døra og Freia kan hoppe rett ut igjen", async ({ page }) => {
    await enterHouse(page);
    const box = button(page, "Anis glitterboks");
    const door = button(page, "Gå ut i snøen");
    await expect(box).toBeInViewport({ ratio: .99 });
    const mat = (await door.boundingBox())!;
    const bounds = (await box.boundingBox())!;
    expect(bounds.x).toBeGreaterThan(mat.x + mat.width);
    await box.tap();
    const cat = button(page, "Hopp ut av glitterboksen");
    await expect(cat).toBeVisible();
    const paws = (await cat.boundingBox())!;
    expect(paws.x + paws.width / 2).toBeCloseTo(bounds.x + bounds.width / 2, 0);
    await cat.tap();
    await expect(button(page, "Klapp Freia")).toBeVisible();
    await page.keyboard.press("e");
    await expect(cat).toBeVisible();
    await door.tap();
    await expect(button(page, "Gå inn i huset")).toBeVisible();
  });

  test("Freia følger gulvet til bildet og platespilleren uten zoom eller merkelapper", async ({ page }) => {
    await enterHouse(page);
    const cat = button(page, "Klapp Freia");
    const door = button(page, "Gå ut i snøen");
    await expect(cat).toBeInViewport({ ratio: .99 });
    await expect(door).toBeInViewport({ ratio: .99 });
    await expect(button(page, "Forstørr")).toHaveCount(0);
    const yarn = button(page, "Lek med garnnøstet");
    const left = await yarn.evaluate(el => el.style.left);
    await yarn.tap();
    await expect.poll(() => yarn.evaluate(el => el.style.left)).not.toBe(left);
    for (const name of ["Snøkulen", "Bildet i vinduskarmen", "Adis platespiller"]) {
      const object = button(page, name);
      await object.tap();
      if (name === "Adis platespiller") {
        await expect(object).toHaveAttribute("data-near", "true");
        await expect(page.getByRole("dialog")).toHaveCount(0);
        await expect(page.locator(".deck")).toHaveAttribute("data-playing", "true");
        await object.tap();
        await expect(page.getByRole("dialog", { name: "Platespilleren" })).toBeVisible();
        await button(page, "Lukk").tap();
      }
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

test("nøstet ruller ved berøring og stopper på gulvet, og Freia kan fange det igjen", () => {
  const yarn = new Yarn();
  const cat = enterWorkshop();
  cat.position = { x: 533, y: 610 };
  let now = 0, hits = 0;
  const advance = (seconds: number, reduced = false) => {
    for (let i = 0; i < seconds * 60; i++) {
      now += 1 / 60;
      cat.advance(1 / 60, now);
      yarn.advance(cat, 1 / 60, now, reduced, () => hits++);
      if (!yarnFits(yarn.position.x, yarn.position.y)) throw Error("Garnnøstet forlot gulvet");
    }
  };
  cat.keys.add("ArrowUp");
  advance(.15);
  cat.stop();
  advance(1);
  expect(yarn.position.y).toBeLessThan(541);
  expect(yarn.angle).not.toBe(0);
  expect(yarn.active).toBe(false);
  for (let i = 1; i <= 3; i++) {
    yarn.play(cat);
    advance(3);
    expect(hits).toBe(i);
  }
  expect(yarn.hugging).toBe(true);
  advance(4);
  expect(yarn.active).toBe(false);
  advance(32, true);
  expect(hits).toBe(3);
  advance(32);
  expect(hits).toBe(4);
});

test("et trykk på nøstet kan avbrytes, E slår og nøstet tilbakestilles etter et besøk", async ({ page }) => {
  await enterHouse(page);
  const ball = button(page, "Lek med garnnøstet");
  const start = await ball.boundingBox();
  await ball.click();
  await page.keyboard.press("Escape");
  await page.waitForTimeout(1450);
  expect(await ball.boundingBox()).toEqual(start);
  await ball.click();
  await expect.poll(async () => (await ball.boundingBox())!.x).toBeLessThan(start!.x - 35);
  await button(page, "Gå ut i snøen").click();
  await button(page, "Gå inn i huset").click();
  await expect(ball).toBeVisible();
  expect(await ball.boundingBox()).toEqual(start);
  const scene = (await page.locator(".workshop__scene").boundingBox())!;
  await page.mouse.click(scene.x + scene.width * 614 / room.width, scene.y + scene.height * 558 / room.height);
  await expect.poll(async () => (await button(page, "Klapp Freia").boundingBox())!.x)
    .toBeLessThan(scene.x + scene.width * 590 / room.width);
  await page.keyboard.press("e");
  await expect.poll(async () => (await ball.boundingBox())!.x).toBeLessThan(start!.x - 25);
});

test("Freia sover midt på senga til hun vekkes og hopper ned før neste besøk", async ({ page }) => {
  await enterHouse(page);
  const bed = button(page, "Senga");
  await bed.click();
  const cat = button(page, "Vekk Freia");
  await expect(cat).toBeVisible();
  await page.waitForTimeout(2100);
  const mattress = (await bed.boundingBox())!;
  const sleeping = (await cat.boundingBox())!;
  expect(Math.abs(sleeping.x + sleeping.width / 2 - mattress.x - mattress.width / 2)).toBeLessThan(mattress.width * .1);
  expect(Math.abs(sleeping.y + sleeping.height / 2 - mattress.y - mattress.height / 2)).toBeLessThan(mattress.height * .1);
  await cat.click();
  await expect(button(page, "Klapp Freia")).toBeVisible();
  await page.keyboard.press("e");
  await expect(cat).toBeVisible();
  await button(page, "Adis uferdige dagbok").click();
  await expect(button(page, "Adis uferdige dagbok")).toHaveAttribute("data-near", "true");
  await expect(cat).toHaveCount(0);
});

test("med redusert bevegelse går Freia rett til sovestillingen og våkner ved bevegelse", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await enterHouse(page);
  await button(page, "Senga").click();
  await expect(button(page, "Vekk Freia")).toBeVisible();
  await page.keyboard.down("ArrowDown");
  await expect(button(page, "Klapp Freia")).toBeVisible();
  await expect(button(page, "Senga")).not.toHaveAttribute("data-near", "true");
  await page.keyboard.up("ArrowDown");
});

test("skuffen og snøkulen gir et kort hint før Freia har fått gavene", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await enterHouse(page);
  const hint = page.getByRole("status").filter({ hasText: "Her mangler det noe" });
  for (const name of ["Den hemmelige skuffen", "Snøkulen"]) {
    await button(page, name).click();
    await expect(hint).toBeVisible();
    await expect(hint).toBeInViewport({ ratio: .99 });
    await expect(hint).toHaveCount(0);
  }
  await expect(button(page, "Den hemmelige skuffen")).toHaveAttribute("aria-expanded", "false");
  expect((await readSave(page)).minner).toMatchObject({ drawerUnlocked: false, globeAwake: false });
});
