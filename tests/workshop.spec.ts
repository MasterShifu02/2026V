import { expect, test, type Page } from "@playwright/test";
import { readSave } from "./save";
import { clearFloor, enterWorkshop, entrance, floorRoute, furnishings, nearest, room, yarnFits } from "../src/planets/minner/map/workshop/floor";
import { Yarn } from "../src/planets/minner/map/workshop/yarn";
import { countAt, countDuration, stillTwelve } from "../src/planets/minner/map/workshop/telescope/twelve";

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

async function enterHouse(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem("minner_guest_names", JSON.stringify({ creator: "Adi", recipient: "Ani", pet: "Freia" }));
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
  for (const point of [{ x: 708, y: 330 }, { x: 1098, y: 385 }, { x: 1044, y: 563 }, { x: 137, y: 685 }, { x: 1122, y: 834 }]) {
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
  await expect(page.getByRole("dialog", { name: "Adis dagbok" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(button(page, "Adis uferdige dagbok")).toHaveAttribute("data-near", "true");
  await page.keyboard.press("e");
  await expect(page.getByRole("dialog", { name: "Adis dagbok" })).toBeVisible();
  await button(page, "Lukk dagboken").click();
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
  await expect(deck).toHaveAttribute("data-record", "Nordlys");
  await expect(deck).toHaveAttribute("data-playing", "true");
  await expect(player).toHaveAttribute("data-near", "true");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect.poll(async () => (await readSave(page)).minner.hearthLit).toBe(true);
  await player.click();
  await expect(button(page, "Sett på pause Nordlys")).toBeVisible();
  await expect(page.locator(".records__song")).toHaveText(["Nordlys", "Stjernestøv", "Peisglød"]);
  await button(page, "Spill Stjernestøv").click();
  await expect(deck).toHaveAttribute("data-record", "Stjernestøv");
  await expect(deck).toHaveAttribute("data-playing", "true");
  await button(page, "Lukk").click();
  const frame = await picture();
  await button(page, "Adis uferdige dagbok").click();
  await expect(page.getByRole("dialog", { name: "Adis dagbok" })).toBeVisible();
  await expect(deck).toHaveAttribute("data-playing", "true");
  await page.keyboard.press("Escape");
  await expect(button(page, "Adis uferdige dagbok")).toHaveAttribute("data-near", "true");
  await expect(deck).toHaveAttribute("data-playing", "true");
  await expect.poll(picture).not.toBe(frame);
  await player.click();
  await button(page, "Spill Peisglød").click();
  await expect(deck).toHaveAttribute("data-record", "Peisglød");
  await button(page, "Sett på pause Peisglød").click();
  await expect(deck).toHaveAttribute("data-playing", "false");
  await button(page, "Spill Peisglød").click();
  await expect(deck).toHaveAttribute("data-playing", "true");
  await page.keyboard.press("Escape");
  await button(page, "Gå ut i snøen").click();
  await button(page, "Gå inn i huset").click();
  await expect(deck).toHaveAttribute("data-playing", "false");
  await player.click();
  await expect(button(page, "Spill Nordlys")).toBeVisible();
  await expect(deck).toHaveAttribute("data-playing", "false");
});

test("teleskopet flyttes uavhengig av Freia og finner tilbake til stjerneparet", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await enterHouse(page);
  const telescope = button(page, "Teleskopet");
  await telescope.click();
  const view = page.getByRole("dialog", { name: "Teleskopet" });
  const sky = view.locator("canvas");
  const frame = () => sky.evaluate((c: HTMLCanvasElement) => c.toDataURL());
  await expect(view).toBeVisible();
  const start = await frame();
  await page.keyboard.press("ArrowLeft");
  expect(await frame() !== start).toBe(true);
  await page.keyboard.press("Home");
  expect(await frame() === start).toBe(true);
  const box = (await sky.boundingBox())!;
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + box.width * .6, y - 60, { steps: 6 });
  await page.mouse.up();
  expect(await frame() !== start).toBe(true);
  await page.keyboard.press("Escape");
  await expect(view).toHaveCount(0);
  await expect(telescope).toHaveAttribute("data-near", "true");
  await page.keyboard.press("e");
  await expect(view).toBeVisible();
  await button(page, "Lukk teleskopet").click();
  await expect(view).toHaveCount(0);
});

test("teleskopet forblir åpent og himmelen beveger seg etter stjerneskuddet", async ({ page }) => {
  await page.clock.install();
  await enterHouse(page);
  await button(page, "Teleskopet").click();
  const view = page.getByRole("dialog", { name: "Teleskopet" });
  const sky = view.locator("canvas");
  await expect(view).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.runFor(3000);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.clock.runFor(8000);
  await expect(view).toBeVisible();
  const frame = () => sky.evaluate((c: HTMLCanvasElement) => c.toDataURL());
  const after = await frame();
  await page.clock.runFor(500);
  expect(await frame() !== after).toBe(true);
  await page.keyboard.press("Escape");
  await expect(button(page, "Teleskopet")).toHaveAttribute("data-near", "true");
});

test("kanoene kommer til live ved trykk, vender tilbake og kan spilles igjen", async ({ page }) => {
  await page.clock.install();
  await enterHouse(page);
  await button(page, "Teleskopet").click();
  const sky = page.getByRole("dialog", { name: "Teleskopet" }).locator("canvas");
  const canoe = button(page, "Kanoene");
  await expect(sky).toBeVisible();
  await expect(canoe).toBeHidden();
  // The lens opening is a CSS transform, independent of the canvas clock.
  await sky.evaluate(c => Promise.all(c.closest(".telescope__rim")!.getAnimations().map(a => a.finished.then(() => undefined))));
  const box = (await sky.boundingBox())!;
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  await page.mouse.move(x + box.width * .28, y);
  await page.mouse.down();
  await page.mouse.move(x - box.width * .27, y + box.width * .05, { steps: 8 });
  await page.mouse.up();
  await page.clock.runFor(100);
  await expect(canoe).toBeVisible();
  const start = (await canoe.boundingBox())!;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 24, y);
  await page.mouse.move(x, y);
  await page.mouse.up();
  await expect(canoe).toHaveAttribute("aria-pressed", "false");
  await canoe.click();
  await expect(canoe).toHaveAttribute("aria-pressed", "true");
  await page.clock.runFor(1800);
  const left = (await canoe.boundingBox())!;
  await page.clock.runFor(3900);
  expect((await canoe.boundingBox())!.x - left.x).toBeGreaterThan(box.width * .2);
  await page.clock.runFor(3800);
  await expect(canoe).toHaveAttribute("aria-pressed", "false");
  expect((await canoe.boundingBox())!.x).toBeCloseTo(start.x, 0);
  await page.keyboard.press("Enter");
  await expect(canoe).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Home");
  await expect(canoe).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(button(page, "Teleskopet")).toHaveAttribute("data-near", "true");
});

test("stjernene teller fra 1 til 12 og lar det siste tallet stå", () => {
  const steps = new Set<number>();
  for (let t = 0; t < countDuration; t += .05) steps.add(countAt(t));
  expect([...steps]).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  expect(countAt(stillTwelve)).toBe(12);
});

test("tallet 12 kan spilles igjen, og tellingen stanser når teleskopet flyttes", async ({ page }) => {
  await page.clock.install();
  await enterHouse(page);
  await button(page, "Teleskopet").click();
  const sky = page.getByRole("dialog", { name: "Teleskopet" }).locator("canvas");
  const twelve = button(page, "Tallet 12");
  await expect(sky).toBeVisible();
  await expect(twelve).toBeHidden();
  await page.keyboard.down("ArrowLeft");
  await page.clock.runFor(1200);
  await page.keyboard.up("ArrowLeft");
  await expect(twelve).toBeVisible();
  await expect(button(page, "Kanoene")).toBeHidden();
  await page.keyboard.press("Space");
  await expect(twelve).toHaveAttribute("aria-pressed", "true");
  await page.clock.runFor(8000);
  await expect(twelve).toHaveAttribute("aria-pressed", "true");
  await page.clock.runFor(3200);
  await expect(twelve).toHaveAttribute("aria-pressed", "false");
  await twelve.click();
  await expect(twelve).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("ArrowRight");
  await expect(twelve).toHaveAttribute("aria-pressed", "false");
  await page.keyboard.press("Home");
  await expect(twelve).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(button(page, "Teleskopet")).toHaveAttribute("data-near", "true");
});

test.describe("berøring i verkstedet", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: "reduce" });

  test("melkeskålen er tilgjengelig uten lyd og Freia kan avbryte og drikke igjen", async ({ page }) => {
    let requests = 0;
    page.on("request", request => { if (request.url().endsWith("/milk.m4a")) requests++; });
    await enterHouse(page);
    const bowl = button(page, "Melkeskålen");
    const drinking = page.locator(".workshop__scene[data-drinking]");
    await bowl.tap();
    await expect(drinking).toBeVisible();
    await expect(bowl).toBeInViewport({ ratio: .99 });
    await expect(button(page, "Klapp Freia")).toBeInViewport({ ratio: .99 });
    await page.setViewportSize({ width: 844, height: 390 });
    await button(page, "Klapp Freia").tap();
    await expect(drinking).toHaveCount(0);
    await bowl.tap();
    await expect(drinking).toBeVisible();
    await expect(drinking).toHaveCount(0, { timeout: 6500 });
    expect(requests).toBe(0);
  });

  test("festivalen respekterer lydpausen og redusert bevegelse når telefonen snus", async ({ page }) => {
    await enterHouse(page);
    await button(page, "Teleskopet").tap();
    const concert = button(page, "Olomouc (o)žije");
    const sky = page.locator("dialog.telescope canvas");
    const audio = page.locator("dialog.telescope audio");
    const frame = () => sky.evaluate((c: HTMLCanvasElement) => c.toDataURL());
    await expect(concert).toBeVisible();
    const hint = await frame();
    await concert.tap();
    await expect(audio).toHaveJSProperty("muted", true);
    await expect(concert).toHaveAttribute("aria-pressed", "true");
    const scene = await frame();
    expect(scene !== hint).toBe(true);
    await page.setViewportSize({ width: 844, height: 390 });
    await expect(concert).toBeInViewport({ ratio: .99 });
    expect(await frame() === scene).toBe(true);
    await concert.tap();
    await expect(audio).toHaveJSProperty("paused", true);
    expect(await frame() === hint).toBe(true);
    await button(page, "Lukk teleskopet").tap();
    await expect(button(page, "Teleskopet")).toHaveAttribute("data-near", "true");
  });

  test("tallet 12 vises som et stillbilde ved redusert bevegelse", async ({ page }) => {
    await enterHouse(page);
    await button(page, "Teleskopet").tap();
    const sky = page.getByRole("dialog", { name: "Teleskopet" }).locator("canvas");
    const twelve = button(page, "Tallet 12");
    await expect(sky).toBeVisible();
    const touch = await page.context().newCDPSession(page);
    await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 100, y: 390 }] });
    await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 285, y: 425 }] });
    await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await touch.detach();
    const frame = () => sky.evaluate((c: HTMLCanvasElement) => c.toDataURL());
    const hint = await frame();
    await twelve.tap();
    await expect(twelve).toHaveAttribute("aria-pressed", "true");
    const final = await frame();
    expect(final !== hint).toBe(true);
    await page.setViewportSize({ width: 844, height: 390 });
    expect(await frame() === final).toBe(true);
    await twelve.tap();
    expect(await frame() === hint).toBe(true);
  });

  test("begge kanoene kan trykkes på ved redusert bevegelse", async ({ page }) => {
    await enterHouse(page);
    await button(page, "Teleskopet").tap();
    const sky = page.getByRole("dialog", { name: "Teleskopet" }).locator("canvas");
    const canoe = button(page, "Kanoene");
    await expect(sky).toBeVisible();
    const touch = await page.context().newCDPSession(page);
    await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 290, y: 410 }] });
    await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 100, y: 430 }] });
    await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await touch.detach();
    await expect(canoe).toBeVisible();
    const frame = () => sky.evaluate((c: HTMLCanvasElement) => c.toDataURL());
    const idle = await frame();
    const upper = (await canoe.boundingBox())!;
    await page.touchscreen.tap(upper.x + upper.width * .31, upper.y + upper.height * .34);
    await expect(canoe).toHaveAttribute("aria-pressed", "true");
    const river = await frame();
    expect(river !== idle).toBe(true);
    await page.setViewportSize({ width: 844, height: 390 });
    expect(await frame() === river).toBe(true);
    const lower = (await canoe.boundingBox())!;
    await page.touchscreen.tap(lower.x + lower.width * .69, lower.y + lower.height * .75);
    expect(await frame() === idle).toBe(true);
  });

  test("stjernehimmelen kan dras og beholder utsnittet når telefonen snus", async ({ page }) => {
    await enterHouse(page);
    await button(page, "Teleskopet").tap();
    const sky = page.getByRole("dialog", { name: "Teleskopet" }).locator("canvas");
    const frame = () => sky.evaluate((c: HTMLCanvasElement) => c.toDataURL());
    await expect(sky).toBeVisible();
    const start = await frame();
    const touch = await page.context().newCDPSession(page);
    await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 285, y: 380 }] });
    await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 110, y: 510 }] });
    await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await touch.detach();
    const moved = await frame();
    expect(moved !== start).toBe(true);
    await page.setViewportSize({ width: 844, height: 390 });
    await expect(sky).toBeInViewport({ ratio: .99 });
    expect(await frame() === moved).toBe(true);
    await button(page, "Lukk teleskopet").tap();
    await expect(button(page, "Teleskopet")).toHaveAttribute("data-near", "true");
  });

  test("dagboken kan leses og sveipes én side om gangen på telefonen", async ({ page }) => {
    await enterHouse(page);
    await button(page, "Adis uferdige dagbok").tap();
    const paper = page.locator(".journal__writing");
    await expect(paper).toHaveCount(1);
    await page.evaluate(() => document.fonts.ready);
    const touch = await page.context().newCDPSession(page);
    await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 310, y: 410 }] });
    await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 90, y: 415 }] });
    await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await touch.detach();
    await expect(page.getByRole("region", { name: "Side 2" })).toBeVisible();
    await button(page, "Forrige side").tap();
    const next = button(page, "Neste side");
    let number = 1;
    while (true) {
      await expect(page.getByRole("region", { name: "Side " + number, exact: true })).toBeVisible();
      await expect(paper.getByRole("heading").first()).toHaveText(/^Dag [0-9]+$/);
      expect(await paper.evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0);
      if (!await next.count()) break;
      await next.tap();
      number++;
    }
    const day = await paper.getByRole("heading").first().innerText();
    await expect.poll(async () => (await readSave(page)).minner.journalDay).toBe(Number(day.slice(4)));
    await page.setViewportSize({ width: 1024, height: 768 });
    await expect(paper.getByRole("heading", { name: day, exact: true })).toBeVisible();
    await button(page, "Lukk dagboken").tap();
  });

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
  await expect(page.getByRole("dialog", { name: "Adis dagbok" })).toBeVisible();
  await page.keyboard.press("Escape");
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

test("Adis dagbok har oppslag, sidetaster og bokmerke", async ({ page }) => {
  await enterHouse(page);
  const book = page.getByRole("dialog", { name: "Adis dagbok" });
  const days = book.getByRole("heading");
  await button(page, "Adis uferdige dagbok").click();
  const side = (number: number) => book.getByRole("region", { name: "Side " + number, exact: true });
  const next = button(page, "Neste side");
  await expect(side(1)).toBeVisible();
  await expect(side(2)).toBeVisible();
  await expect(days.first()).toHaveText(/^Dag [0-9]+$/);
  await expect(button(page, "Forrige side")).toHaveCount(0);
  await page.keyboard.press("ArrowRight");
  await expect(side(3)).toBeVisible();
  await next.click();
  await expect(side(5)).toBeVisible();
  const bookmark = await days.allTextContents();
  await page.keyboard.press("Escape");
  await expect(book).toHaveCount(0);
  await page.keyboard.press("e");
  await expect(days).toHaveText(bookmark);
  let number = 5;
  while (await next.count()) {
    await page.keyboard.press("ArrowRight");
    number += 2;
    await expect(side(number)).toBeVisible();
  }
  await page.keyboard.press("ArrowLeft");
  await expect(side(number - 2)).toBeVisible();
  await page.mouse.click(15, 80);
  await expect(book).toHaveCount(0);
});
