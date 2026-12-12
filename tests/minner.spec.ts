import { expect, test, type Page } from "@playwright/test";
import { Walk } from "../src/planets/minner/map/walk";
import { canWalk, clearLine, places, start, track, world } from "../src/planets/minner/map/world";
import { onTrain, passenger, trainAngle, tripDuration } from "../src/planets/minner/map/train";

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

async function takeHouseKey(page: Page) {
  await button(page, "Huset").click();
  await button(page, "Gå inn i huset").click();
  await expect(page.getByRole("dialog")).toContainText("Freia fant nøkkelen i Adis favorittsokk");
  await button(page, "Lukk").click();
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

test("en avbrutt snarvei går ikke inn i huset senere", () => {
  const cat = new Walk();
  let visits = 0;
  const goInside = () => cat.go(places.house.stop, "house", () => { visits++; });
  const finish = () => {
    for (let i = 0; i < 120; i++) cat.advance(.05, i / 20);
  };
  goInside();
  cat.advance(.05, 0);
  cat.stop();
  cat.go(places.house.stop, "house");
  finish();
  expect(visits).toBe(0);
  cat.go(places.box.stop, "box");
  finish();
  goInside();
  finish();
  expect(visits).toBe(1);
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

test("katten lander på samme sted etter turen og følger vogna gjennom begge svingene", () => {
  const dock = places.train.stop;
  expect(passenger(0, dock, false).position).toEqual(dock);
  expect(passenger(tripDuration, dock, false).position).toEqual(dock);
  const seats = Array.from({ length: 141 }, (_, i) => passenger(i / 10, dock, false).position);
  expect(Math.min(...seats.map(p => p.x))).toBeLessThan(track.x - track.rx + 2);
  expect(Math.max(...seats.map(p => p.x))).toBeGreaterThan(track.x + track.rx - 2);
  expect(passenger(tripDuration / 2, dock, false).position.y).toBeLessThan(track.y);
});

test("Freia kan få kos og bli med toget, og kontrollene virker igjen etter turen", async ({ page }) => {
  await enter(page);
  const pet = button(page, "Klapp Freia");
  const hint = page.getByText("Trykk i snøen for å gå med Freia");
  await expect(hint).toBeVisible();
  await pet.click();
  await expect(hint).toHaveCount(0);
  await button(page, "Toget").click();
  await button(page, "Besøk perrongen").click();
  await button(page, "Ta med Freia").click();
  await expect(pet).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(pet).toBeVisible();
  await page.keyboard.press("e");
  await button(page, "Ta med Freia").click();
  await expect(button(page, "Besøk perrongen")).toBeVisible({ timeout: 22000 });
  await page.keyboard.press("k");
  await page.keyboard.down("ArrowDown");
  await expect(button(page, "Besøk perrongen")).toHaveCount(0);
  await page.keyboard.up("ArrowDown");
});

test("puslespillet lagrer brikker, låser riktig plass og tenner lysene på huset", async ({ page }) => {
  await enter(page);
  await button(page, "Huset").click();
  await button(page, "Gå inn i huset").click();
  const puzzle = page.getByRole("group", { name: "Bildepuslespill" });
  const pieces = puzzle.getByRole("button");
  async function matchOne(drag: boolean) {
    const piece = puzzle.locator("button:enabled").first();
    const label = await piece.getAttribute("aria-label");
    const number = Number(label?.match(/Brikke (\d+)/)?.[1]);
    const target = pieces.nth(number - 1);
    if (drag) await piece.dragTo(target);
    else {
      await piece.click();
      await target.click();
    }
  }
  await expect(pieces).toHaveCount(12);
  await matchOne(true);
  await expect(puzzle.locator("button:disabled")).toHaveCount(1);
  await button(page, "Lukk").click();
  await page.reload();
  await button(page, "Huset").click();
  await button(page, "Gå inn i huset").click();
  await expect(puzzle.locator("button:disabled")).toHaveCount(1);
  for (let i = 0; i < 10; i++) await matchOne(false);
  await expect(page.getByText("12 av 12 på plass")).toBeVisible();
  await expect(puzzle.getByRole("img", { name: /Freia på taket/ })).toBeVisible();
  await button(page, "Legg på nytt").click();
  await expect(page.getByText("0 av 12 på plass")).toBeVisible();
  await button(page, "Lukk").click();
  expect(await page.evaluate(() => sessionStorage.getItem("ani_minner_house_lights"))).toBe("completed");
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
  await button(page, "Lukk").click();
  await expect(button(page, "Gå inn i huset")).toBeVisible();
  await click(270, 525);
  await expect(button(page, "Gå inn i huset")).toHaveCount(0);
  await button(page, "Slik spiller du").click();
  await expect(page.getByRole("dialog")).toContainText("piltastene");
  await expect(page.getByRole("heading", { name: "På tur med Freia" })).toBeVisible();
  await button(page, "Lukk").click();
  await page.reload();
  await expect(button(page, "Huset")).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("ani_music_paused"))).toBe("true");
  await button(page, "Tilbake til universet").click();
  await expect(page).toHaveURL(/\/univers$/);
});

test("messingnøkkelen husker halve omdreininger og avslører brevet først ved full opptrekking", async ({ page }) => {
  await enter(page);
  await takeHouseKey(page);
  await button(page, "Spilledåsen").click();
  await button(page, "Åpne spilledåsen").click();
  const dialog = page.getByRole("dialog", { name: "Adi sin spilledåse", exact: true });
  const adi = dialog.getByRole("img", { name: /Adi i blå dress med en rød rose/ });
  const key = button(page, "Trekk opp spilledåsen");
  const stop = button(page, "Stopp melodien");
  const reason = dialog.locator(".letter__reason");
  await expect(dialog).toContainText("kongelige urmakeren");
  await expect(dialog).toContainText("det siste gjenlevende mennesket på Minner");
  await expect(dialog).toContainText("julegave til Ani");
  await expect(reason).toHaveCount(0);
  await expect(key).toHaveCount(0);
  await expect(adi).toHaveCount(0);
  await button(page, "Sett inn nøkkelen").click();
  await expect(adi).toBeVisible();
  await expect(dialog).not.toContainText(/Drei nøkkelen|eller trykk på den fire/);
  await expect(key.locator(".winding-key__arrow")).toHaveCount(0);
  await dialog.locator("img").evaluate((img: HTMLImageElement) => img.decode());
  await key.hover();
  const rect = (await key.boundingBox())!;
  const at = (angle: number) => page.mouse.move(
    rect.x + rect.width * (.5 + .37 * Math.cos(angle)),
    rect.y + rect.height * (.5 + .37 * Math.sin(angle))
  );
  async function wind(from: number, angle: number) {
    await at(from);
    await page.mouse.down();
    for (let i = 1; i <= 16; i++) await at(from + angle * i / 16);
    await page.mouse.up();
  }
  await wind(0, -Math.PI);
  await wind(0, Math.PI);
  await expect(stop).toHaveCount(0);
  await expect(reason).toHaveCount(0);
  await wind(Math.PI, Math.PI);
  await expect(stop).toBeVisible();
  await expect(adi.locator(".clockmaker__offer")).toHaveCSS("animation-name", "adi-offer");
  await expect(reason).toHaveText(/^“.+”$/);
  const first = await reason.innerText();
  await expect(dialog).not.toContainText("kongelige urmakeren");
  await expect(stop).toHaveCount(0, { timeout: 15000 });
  await expect(adi.locator(".clockmaker__offer")).toHaveCSS("animation-name", "none");
  await expect(reason).toHaveCount(0);
  await expect(dialog.getByText("Til Ani", { exact: true })).toBeVisible();
  await button(page, "Lukk").click();
  await button(page, "Åpne spilledåsen").click();
  await expect(dialog).toContainText("Til Ani");
  await expect(dialog).not.toContainText("kongelige urmakeren");
  await expect(reason).toHaveCount(0);
  await button(page, "Les historien").click();
  await expect(dialog).toContainText("kongelige urmakeren");
  for (let i = 0; i < 4; i++) await key.press("Enter");
  await expect(stop).toBeVisible();
  await expect(reason).toBeVisible();
  await expect(reason).not.toHaveText(first);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(button(page, "Åpne spilledåsen")).toBeVisible();
});

test("brevet er lesbart også uten lyd og historien kan leses på nytt etter omlasting", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, "AudioContext", { value: undefined }));
  await enter(page);
  const open = async () => {
    await button(page, "Spilledåsen").click();
    await button(page, "Åpne spilledåsen").click();
  };
  await takeHouseKey(page);
  await open();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("julegave til Ani");
  await expect(button(page, "Sett inn nøkkelen")).toBeVisible();
  await page.reload();
  await open();
  await expect(dialog).not.toContainText("julegave til Ani");
  await button(page, "Les historien").click();
  await expect(dialog).toContainText("julegave til Ani");
  await button(page, "Sett inn nøkkelen").press("Enter");
  for (let i = 0; i < 4; i++) await button(page, "Trekk opp spilledåsen").press("Space");
  await expect(dialog.locator(".letter__reason")).toHaveText(/^“.+”$/);
  await expect(dialog).toContainText("Melodien kunne ikke spilles");
  await button(page, "Lukk").click();
});

test("favorittsokken gir nøkkelen, og først når Ani setter den inn åpnes skrinet", async ({ page }) => {
  await enter(page);
  await button(page, "Spilledåsen").click();
  await button(page, "Åpne spilledåsen").click();
  const dialog = page.getByRole("dialog");
  const wind = button(page, "Trekk opp spilledåsen");
  const insert = button(page, "Sett inn nøkkelen");
  const letter = dialog.locator(".box-letter");
  await expect(dialog).toContainText("Nøkkelen ligger i Adis favorittsokk i huset.");
  await expect(dialog).not.toContainText(/1896|Tilbake til kartet|Vis konvolutten|Les historien/);
  await expect(dialog.getByAltText("Lukket spilledåse")).toBeVisible();
  await expect(page.locator(".winter__stump")).toHaveCount(1);
  await expect(wind).toHaveCount(0);
  await expect(insert).toHaveCount(0);
  await expect(letter).toContainText("det siste gjenlevende mennesket på Minner");
  await letter.click();
  await expect(letter).toContainText("Til Ani");
  await letter.press("Space");
  await expect(letter).toContainText("kongelige urmakeren");
  await expect(button(page, "Gå til huset")).toHaveCount(0);
  await dialog.getByText("Nøkkelen ligger i Adis favorittsokk i huset.").click();
  await dialog.locator(".box-scene").click();
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(button(page, "Åpne spilledåsen")).toBeVisible();
  await button(page, "Huset").click();
  await button(page, "Gå inn i huset").click();
  await expect(dialog).toContainText("Freia fant nøkkelen i Adis favorittsokk", { timeout: 8000 });
  await expect(button(page, "Ta med nøkkelen")).toHaveCount(0);
  await button(page, "Gå til spilledåsen").click();
  await expect(insert).toBeVisible({ timeout: 8000 });
  await expect(dialog.getByAltText("Lukket spilledåse")).toBeVisible();
  await expect(wind).toHaveCount(0);
  await expect(letter).toContainText("Til Ani");
  await dialog.locator(".closed-box__socket").click();
  await expect(dialog.getByAltText("Åpen spilledåse")).toBeVisible();
  await expect(page.locator(".winter__stump")).toHaveCount(0);
  await expect(wind).toBeVisible();
  await expect(button(page, "Stopp melodien")).toHaveCount(0);
  await expect(letter.locator(".letter__reason")).toHaveCount(0);
  await page.reload();
  await button(page, "Spilledåsen").click();
  await button(page, "Åpne spilledåsen").click();
  await expect(insert).toHaveCount(0);
  await expect(wind).toBeVisible();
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
    const key = button(page, "Trekk opp spilledåsen");
    await expect(page.getByRole("dialog")).toContainText("kongelige urmakeren");
    await expect(key).toHaveCount(0);
    await button(page, "Lukk").tap();
    await button(page, "Huset").tap();
    await button(page, "Gå inn i huset").tap();
    await expect(page.getByText("0 av 12 på plass")).toBeVisible({ timeout: 8000 });
    await button(page, "Gå til spilledåsen").tap();
    await button(page, "Sett inn nøkkelen").tap();
    await expect(page.getByRole("dialog")).toContainText("Til Ani");
    for (let i = 0; i < 3; i++) await key.tap();
    const reason = page.locator(".letter__reason");
    await expect(reason).toHaveCount(0);
    await key.tap();
    await expect(reason).toHaveText(/^“.+”$/);
    const adi = page.locator(".clockmaker");
    await expect(adi.locator(".clockmaker__heart")).toHaveCSS("opacity", "1");
    expect(await adi.evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
    const first = await reason.innerText();
    await button(page, "Stopp melodien").tap();
    await expect(adi.locator(".clockmaker__heart")).toHaveCSS("opacity", "0");
    await page.locator(".letter__message").tap();
    await expect(page.getByRole("dialog")).toContainText("kongelige urmakeren");
    await page.locator(".letter__story").tap();
    await expect(reason).toHaveText(first);
    for (let i = 0; i < 4; i++) await key.tap();
    await expect(button(page, "Stopp melodien")).toBeVisible();
    const second = await reason.innerText();
    expect(second).not.toBe(first);
    await button(page, "Stopp melodien").tap();
    for (let i = 0; i < 4; i++) await key.tap();
    await expect(reason).not.toHaveText(second);
    await button(page, "Lukk").tap();
    expect(await page.evaluate(() => localStorage.getItem("ani_music_paused"))).toBe("true");
    await expect(button(page, "Åpne spilledåsen")).toBeVisible();
    await button(page, "Huset").tap();
    await expect(button(page, "Gå inn i huset")).toBeVisible({ timeout: 8000 });
    await page.setViewportSize({ width: 844, height: 390 });
    await button(page, "Gå inn i huset").tap();
    await expect(button(page, "Ta med nøkkelen")).toHaveCount(0);
    await expect(page.getByRole("dialog")).toContainText("Spilledåsen er låst opp");
    const tiles = page.getByRole("group", { name: "Bildepuslespill" }).getByRole("button");
    await tiles.nth(0).tap();
    await expect(tiles.nth(0)).toHaveAttribute("aria-pressed", "true");
    await tiles.nth(1).tap();
    await expect(page.getByRole("button", { pressed: true })).toHaveCount(0);
    await button(page, "Lukk").tap();
    await expect(button(page, "Gå inn i huset")).toBeVisible();
  });
});
