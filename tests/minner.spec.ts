import { newSave } from "../src/shared/storage/schema";
import { readSave } from "./save";
import { expect, test, type Page } from "@playwright/test";
import { dawnDuration, firstReturn, Railway } from "../src/planets/minner/map/railway";
import { rollFrame } from "../src/planets/minner/map/petting";
import { Walk } from "../src/planets/minner/map/walk";
import { bed, canWalk, clearLine, places, start, track, world } from "../src/planets/minner/map/world";
import { onTrain, passenger, trainAngle, tripDuration } from "../src/planets/minner/map/train";
import { postmark, timeline } from "../src/planets/minner/memories/trips";
import { ornamentsFor } from "../src/planets/minner/memories/ornaments";

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

async function arrive(page: Page, opened = false) {
  // The full code, quiz and ticket flow is covered by journey.spec.ts.
  await page.addInitScript(hasOpened => {
    localStorage.setItem("minner_guest_names", JSON.stringify({ creator: "Adi", recipient: "Ani", pet: "Freia" }));
    sessionStorage.setItem("ani_escape_ticket_granted", "granted");
    localStorage.setItem("ani_music_paused", "true");
    if (hasOpened) localStorage.setItem("ani_minner_freia_gift", "opened");
  }, opened);
  await page.goto("minner/vinterkart");
}

async function wake(page: Page) {
  const box = button(page, "Vekk Freia");
  await box.click();
  await box.click();
  await expect(button(page, "Klapp Freia")).toBeVisible();
}

async function enter(page: Page) {
  await arrive(page, true);
  await expect(page).toHaveURL(/\/minner\/vinterkart$/);
  await wake(page);
  await expect(button(page, "Slik spiller du")).toBeVisible();
}

// Independent activities can resume from the saved state after the first lap.
async function enterPowered(page: Page) {
  await page.addInitScript(() => localStorage.setItem("ani_minner_power", "restored"));
  await enter(page);
}

async function findJacketKey(page: Page) {
  await expect(button(page, "Den rutete jakka")).toHaveCount(0);
  await button(page, "Bildepuslespill").click();
  const puzzle = page.getByRole("group", { name: "Bildepuslespill" });
  await expect(puzzle).toBeVisible();
  for (let i = 0; i < 11; i++) {
    const piece = puzzle.locator("button:enabled").first();
    const number = Number((await piece.getAttribute("aria-label"))?.match(/Brikke (\d+)/)?.[1]);
    await piece.press("Enter");
    await puzzle.getByRole("button").nth(number - 1).press("Enter");
  }
  await button(page, "Vis baksiden").click();
  await expect(button(page, "Vis forsiden")).toHaveAccessibleDescription("PS. Se i lommen på jakken min.");
  await button(page, "Lukk").click();
  await button(page, "Den rutete jakka").click();
  await expect(page.getByRole("status")).toContainText("Freia fant nøkkelen!");
}

async function takeHouseKey(page: Page) {
  await button(page, "Huset").click();
  await button(page, "Gå inn i huset").click();
  await findJacketKey(page);
  await button(page, "Gå ut i snøen").click();
  await expect(button(page, "Gå inn i huset")).toBeVisible();
}

async function solveTimeline(page: Page) {
  await expect(button(page, "Ta med Freia")).toHaveCount(0);
  for (const [i, trip] of timeline.entries()) {
    await button(page, trip.country).click();
    await button(page, "Stopp " + (i + 1)).click();
  }
  await expect(button(page, "Ta med Freia")).toBeVisible();
}

test("alle stopp kan nås fra hverandre uten å krysse spor, lykter eller skog", () => {
  expect(canWalk(bed)).toBe(false);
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

test("tre klapp på rad får Freia til å rulle, mer kos forlenger rullen og bevegelse avbryter den", () => {
  const freia = new Walk();
  const pose = (time: number) => rollFrame(freia.petting, time, true);
  freia.pet(0);
  freia.pet(2);
  freia.pet(2.4);
  expect(pose(2.5)).toBeUndefined();
  freia.pet(2.8);
  expect(pose(2.8)).toBe(0);
  expect(pose(3.6)).toBeGreaterThanOrEqual(5);
  expect(rollFrame(freia.petting, 3, false)).toBe(5);
  const before = pose(4.4);
  freia.pet(4.4);
  expect(pose(4.4)).toBe(before);
  expect(pose(6.1)).toBeGreaterThanOrEqual(5);
  const sittingUp = pose(7.3);
  expect(sittingUp).toBeLessThan(5);
  freia.pet(7.3);
  expect(pose(7.3)).toBe(sittingUp);
  expect(pose(10.6)).toBeUndefined();
  expect(freia.position).toEqual(start);
  freia.pet(11);
  expect(pose(11)).toBeUndefined();
  freia.pet(11.3);
  freia.pet(11.5);
  expect(pose(12)).toBeDefined();
  freia.go(places.train.stop);
  freia.advance(.04, 12);
  expect(pose(12)).toBeUndefined();
  expect(freia.moving).toBe(true);
  freia.pet(12.2);
  expect(pose(12.2)).toBeUndefined();
});

test("gaven åpnes på fem trykk, så får Ani brevet og kan styre Freia", async ({ page }) => {
  await arrive(page);
  const gift = button(page, "Åpne gaven til Ani");
  const pet = button(page, "Klapp Freia");
  const stage = page.locator(".winter__stage");
  await expect(gift).toBeVisible();
  const width = (await stage.boundingBox())!.width;
  await page.keyboard.press("k");
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("e");
  await expect(pet).toHaveCount(0);
  await expect(button(page, "Huset")).toHaveCount(0);
  await gift.click();
  await expect.poll(async () => (await stage.boundingBox())!.width).toBeGreaterThan(width * 1.5);
  await gift.click();
  await gift.press("Enter");
  await expect(page.getByRole("status")).toContainText("pote");
  await gift.press("Space");
  await expect(page.getByRole("status")).toContainText("blå øyne");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  expect((await readSave(page)).minner.gift).toBe(false);
  await gift.click();
  const letter = page.getByRole("dialog", { name: "Brev fra Adi til Ani" });
  await expect(letter).toContainText("fjordene ved Bergen");
  await expect(letter).toContainText("Jeg skulle egentlig bare sende deg skjerfet, men det begynner å bli for kaldt her for Freia.");
  await expect(pet).toHaveCount(0);
  await letter.getByText("Din Adi").click();
  await expect(pet).toBeVisible();
  await expect.poll(async () => (await stage.boundingBox())!.width).toBeCloseTo(width, 0);
  await pet.click({ clickCount: 3 });
  await expect(pet).toHaveAttribute("data-rolling", "");
  await page.goto("minner");
  await expect(button(page, "Vekk Freia")).toBeVisible();
  await expect(gift).toHaveCount(0);
  await expect(letter).toHaveCount(0);
});

test("Freia kan legge seg igjen, og brevet forstyrrer verken søvn eller oppvåkning", async ({ page }) => {
  await enter(page);
  const bedButton = button(page, "Legg Freia i esken");
  const wakeButton = button(page, "Vekk Freia");
  const pet = button(page, "Klapp Freia");
  const envelope = button(page, "Les brevet fra Adi");
  await envelope.click();
  await expect(page.getByRole("dialog")).toContainText("Gi henne tre klapp");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(pet).toBeVisible();
  await button(page, "Toget").click();
  await expect(button(page, "Besøk perrongen")).toBeVisible();
  await bedButton.click();
  await page.keyboard.press("Escape");
  await expect(pet).toBeVisible();
  await bedButton.click();
  await expect(wakeButton).toBeVisible();
  await expect(pet).toHaveCount(0);
  await wakeButton.press("Enter");
  await expect(page.getByRole("status")).toContainText("gjesper");
  await envelope.click();
  await button(page, "Brett sammen brevet fra Adi").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(wakeButton).toBeVisible();
  await expect(button(page, "Huset")).toHaveCount(0);
  await wakeButton.press("Space");
  await expect(pet).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.reload();
  await expect(wakeButton).toBeVisible();
  await wakeButton.click();
  await expect(pet).toHaveCount(0);
  await wakeButton.click();
  await expect(pet).toBeVisible();
  expect((await readSave(page)).settings.paused).toBe(true);
});

test("Freia kan få snø på hodet ved steinene og gå videre med en gang", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await enter(page);
  const stage = (await page.locator(".winter__stage").boundingBox())!;
  await page.mouse.click(stage.x + 806 * stage.width / world.width, stage.y + 269 * stage.height / world.height);
  const snow = page.getByText("Snø fra en gran", { exact: false });
  await expect(snow).toHaveCount(1, { timeout: 12000 });
  await page.keyboard.down("ArrowDown");
  await expect(snow).toHaveCount(0, { timeout: 1000 });
  await page.keyboard.up("ArrowDown");
});

test("Freia kan klappes og styres mens hun leker med snøfnugget", async ({ page }) => {
  test.setTimeout(45000);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await enter(page);
  const cat = button(page, "Klapp Freia");
  await expect(cat).toHaveAttribute("data-idle", "flake", { timeout: 36000 });
  await cat.click();
  await expect(cat).not.toHaveAttribute("data-idle", "flake", { timeout: 1000 });
  await page.keyboard.press("k");
  await page.keyboard.press("k");
  await expect(cat).toHaveAttribute("data-rolling", "");
  await page.keyboard.down("ArrowUp");
  await expect(cat).not.toHaveAttribute("data-rolling", "");
  await page.keyboard.up("ArrowUp");
});

test("klikk og K kan kombineres for å klappe Freia", async ({ page }) => {
  await enter(page);
  const pet = button(page, "Klapp Freia");
  await pet.click({ clickCount: 2 });
  await expect(pet).not.toHaveAttribute("data-rolling", "");
  await page.keyboard.press("k");
  await expect(pet).toHaveAttribute("data-rolling", "");
  await page.keyboard.press("Escape");
  await expect(pet).not.toHaveAttribute("data-rolling", "");
});

test("bare en hel første runde kan tenne lysene", () => {
  const train = new Railway(false);
  const quiet = () => {};
  train.depart(false);
  expect(train.phase).toBe("dormant");
  train.startFirstLap();
  const start = train.angle;
  train.advance(firstReturn - .01, quiet);
  expect(train.phase).toBe("restoring");
  expect(train.angle - start).toBeLessThan(Math.PI * 2);
  expect(train.warmth).toBe(0);
  train.stop();
  expect(train.phase).toBe("dormant");
  expect(train.engineOn).toBe(false);
  train.startFirstLap();
  train.advance(firstReturn, quiet);
  expect(train.angle - start).toBeCloseTo(Math.PI * 2);
  expect(train.phase).toBe("awakening");
  train.advance(dawnDuration, quiet);
  expect(train.phase).toBe("powered");
  train.depart(false);
  train.stop();
  expect(train.powered).toBe(true);
});

test("Minneekspressen og juletreet viser de samme sju bildene i rekkefølge", async ({ page }) => {
  const memories = [
    ["Norge", "2024-05", "norge.svg"],
    ["Spania", "2024-06", "spain.svg"],
    ["Tsjekkia", "2024-08-06", "czechia.svg"],
    ["Østerrike", "2024-08-09", "austria.svg"],
    ["Danmark", "2025-01", "denmark.svg"],
    ["Polen", "2026-01", "poland.svg"],
    ["Sverige", "2026-09", "sweden.svg"]
  ];
  await enterPowered(page);
  await button(page, "Toget").click();
  await button(page, "Besøk perrongen").click();
  await button(page, "Åpne reiseminnene").click();
  const stops = page.locator(".express-stops time");
  await expect(stops).toHaveCount(memories.length);
  await expect(stops.nth(2)).toHaveText("6. aug. 2024");
  await expect(stops.nth(3)).toHaveText("9. aug. 2024");
  for (const [i, [country, date, photo]] of memories.entries()) {
    await expect(stops.nth(i)).toHaveAttribute("datetime", date);
    const card = button(page, country);
    expect(await card.locator("img").getAttribute("src")).toContain("/postcards/" + photo);
    await card.click();
    await button(page, "Stopp " + (i + 1)).click();
  }
  await button(page, "Lukk").click();
  await page.reload();
  await wake(page);
  await button(page, "Reiseminner i juletreet").press("Enter");
  for (const [country, date, photo] of memories) {
    await expect(page.locator(".bauble h2")).toHaveText(country);
    await expect(page.locator(".bauble time")).toHaveAttribute("datetime", date);
    const image = page.locator(".bauble img");
    expect(await image.getAttribute("src")).toContain("/postcards/" + photo);
    await image.evaluate((img: HTMLImageElement) => img.decode());
    await button(page, "Neste minne").click();
  }
});

test("julekulene beholder plass, farge og tone når nye minner kommer til", () => {
  const all = ornamentsFor(timeline.map(trip => trip.id));
  expect(new Set(all.map(item => item.note)).size).toBe(timeline.length);
  for (const item of all) {
    expect(ornamentsFor([item.trip.id])).toEqual([item]);
  }
});

test("postkort kan plasseres med dra og slipp, inspiseres og fortsettes etter omlasting", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await enter(page);
  await button(page, "Toget").click();
  await button(page, "Besøk perrongen").click();
  const first = button(page, timeline[0].country);
  const dialog = page.getByRole("dialog");
  await expect(dialog).toHaveAttribute("lang", "nb");
  const names = await dialog.locator(".express-card").allTextContents();
  expect(names.sort()).toEqual(["Danmark", "Norge", "Polen", "Spania", "Sverige", "Tsjekkia", "Østerrike"]);
  await dialog.locator(".express-card img").evaluateAll(images =>
    Promise.all(images.map(image => (image as HTMLImageElement).decode()))
  );
  const envelope = button(page, "Brev fra Adi på perrongen");
  await expect(envelope.locator("svg")).toHaveCSS("animation-name", "none");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(envelope.locator("svg")).toHaveCSS("animation-name", "express-nudge");
  await envelope.click();
  await expect(page.getByRole("dialog", { name: "Minneekspressen" })).toBeVisible();
  const letter = dialog.locator(".express-letter blockquote");
  await expect(letter.locator(".express-ink")).toContainText("Det er minner som gir denne verdenen liv.");
  await button(page, "Oversett brevet til engelsk").click();
  await expect(letter).toHaveAttribute("lang", "en");
  await expect(letter.locator(".express-ink")).toContainText("This world runs on memories.");
  await expect(button(page, "Tilbake til tidslinjen")).toBeVisible();
  await button(page, "Vis brevet på norsk").press("Enter");
  await expect(letter).toHaveAttribute("lang", "nb");
  await expect(letter.locator(".express-ink cite")).toHaveText("Adi");
  await button(page, "Oversett brevet til engelsk").click();
  await button(page, "Tilbake til tidslinjen").click();
  await expect(envelope.locator("svg")).toHaveCSS("animation-name", "none");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await button(page, "Brev fra Adi på perrongen").click();
  await expect(letter).toHaveAttribute("lang", "nb");
  await expect(page.locator(".express-letter")).not.toContainText("P.S.");
  await button(page, "Tilbake til tidslinjen").click();
  await first.dragTo(button(page, "Stopp 2"));
  const message = page.getByRole("dialog").getByRole("status");
  await expect(message).toHaveText("Kortet passer ikke her.");
  expect((await readSave(page)).minner.stations).toEqual([]);
  await first.dragTo(button(page, "Stopp 1"));
  await expect(button(page, "Stopp 1 · " + timeline[0].country)).toBeVisible();
  await expect(page.getByRole("meter")).toHaveAttribute("aria-valuenow", "1");
  await button(page, timeline[1].country).click();
  await expect(message).not.toContainText(postmark(timeline[1]));
  await button(page, "Stopp 2").click();
  await page.reload();
  await wake(page);
  await button(page, "Toget").click();
  await button(page, "Besøk perrongen").click();
  await expect(button(page, "Ta med Freia")).toHaveCount(0);
  await button(page, "Stopp 1 · " + timeline[0].country).click();
  await expect(page.locator(".express-photo img")).toBeVisible();
  await expect(page.locator(".express-photo time")).toHaveText(postmark(timeline[0]));
  await page.keyboard.press("Escape");
  await expect(button(page, "Stopp 2 · " + timeline[1].country)).toBeVisible();
  expect((await readSave(page)).minner.power).toBe(false);
});

test("låst hus gir ingen nøkkel, heller ikke etter en avbrutt tur", async ({ page }) => {
  await enter(page);
  await button(page, "Toget").click();
  await button(page, "Besøk perrongen").click();
  await expect(button(page, "Kjør en runde")).toHaveCount(0);
  await solveTimeline(page);
  await button(page, "Ta med Freia").press("Enter");
  await expect(button(page, "Avslutt turen")).toBeVisible();
  await page.keyboard.press("Escape");
  await button(page, "Besøk perrongen").click();
  await expect(button(page, "Ta med Freia")).toBeVisible();
  await button(page, "Lukk").click();
  await expect(button(page, "Reiseminner i juletreet")).toHaveCount(0);
  await expect(button(page, "Stjernen på juletreet")).toHaveCount(0);
  await button(page, "Huset").click();
  await expect(button(page, "Prøv døra")).toBeVisible({ timeout: 9000 });
  await page.keyboard.press("e");
  await expect(page.getByRole("heading", { name: "Huset er låst" })).toBeVisible();
  await expect(page.getByRole("group", { name: "Bildepuslespill" })).toHaveCount(0);
  expect((await readSave(page)).minner.key).toBe(false);
  expect((await readSave(page)).minner.power).toBe(false);
});

test("Freias første runde åpner huset og strømmen forblir på når hun våkner igjen", async ({ page }) => {
  test.setTimeout(65000);
  await enter(page);
  const map = page.locator(".winter");
  await expect(map).toHaveAttribute("data-phase", "dormant");
  await button(page, "Toget").click();
  await button(page, "Besøk perrongen").click();
  await solveTimeline(page);
  const lever = button(page, "Ta med Freia");
  const rect = (await lever.boundingBox())!;
  await page.mouse.move(rect.x + 26, rect.y + 26);
  await page.mouse.down();
  await page.mouse.move(rect.x + rect.width - 26, rect.y + 26, { steps: 8 });
  await page.mouse.up();
  await expect(map).toHaveAttribute("data-phase", "restoring");
  await expect(button(page, "Klapp Freia")).toHaveCount(0);
  await expect(map).toHaveAttribute("data-phase", "awakening", { timeout: 31000 });
  expect((await readSave(page)).minner.power).toBe(true);
  await expect(map).toHaveAttribute("data-phase", "powered", { timeout: 11000 });
  await expect(button(page, "Stjernen på juletreet")).toBeVisible();
  await button(page, "Besøk perrongen").click();
  await expect(button(page, "Kjør en runde")).toBeVisible();
  await page.reload();
  await wake(page);
  await expect(map).toHaveAttribute("data-phase", "powered");
  const tree = button(page, "Reiseminner i juletreet");
  await tree.press("Enter");
  await expect(page.getByRole("heading")).toHaveText(timeline[0].country);
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByRole("heading")).toHaveText(timeline[timeline.length - 1].country);
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("heading")).toHaveText(timeline[0].country);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await takeHouseKey(page);
});

test("stjernen beholder graveringen ved omlasting og forkaster uferdige endringer", async ({ page }) => {
  await enterPowered(page);
  const star = button(page, "Stjernen på juletreet");
  const field = page.getByRole("textbox", { name: "Hvor går vårt neste eventyr?" });
  const inscription = page.locator(".gold-star__area");
  await star.press("Enter");
  await field.fill("   ");
  await expect(button(page, "Graver")).toBeDisabled();
  await field.fill("  Tromsø  med  tog  ");
  await expect(inscription).toHaveText("Tromsø med tog");
  expect((await readSave(page)).minner.engraving).toBe("");
  await field.press("Enter");
  await expect(button(page, "Endre gravering")).toBeVisible();
  await expect.poll(async () => (await readSave(page)).minner.engraving).toBe("Tromsø med tog");
  await page.reload();
  await wake(page);
  await star.click();
  await expect(inscription).toHaveText("Tromsø med tog");
  await button(page, "Endre gravering").click();
  await expect(field).toHaveValue("Tromsø med tog");
  await field.fill("Paris");
  await page.keyboard.press("Escape");
  await star.click();
  await expect(inscription).toHaveText("Tromsø med tog");
  await button(page, "Endre gravering").click();
  await field.fill("Ålesund");
  await button(page, "Graver").click();
  await button(page, "Lukk").click();
  await expect.poll(async () => (await readSave(page)).minner.engraving).toBe("Ålesund");
  await expect(button(page, "Klapp Freia")).toBeVisible();
});

test("Freia kan få kos og bli med toget, og kontrollene virker igjen etter turen", async ({ page }) => {
  await enterPowered(page);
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
  await enterPowered(page);
  await button(page, "Huset").click();
  await button(page, "Gå inn i huset").click();
  await button(page, "Bildepuslespill").click();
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
  await expect(puzzle.locator(".puzzle__turn, #puzzle-note")).toHaveCount(0);
  const outlines = await puzzle.locator("clipPath path").evaluateAll(paths => paths.map(p => p.getAttribute("d")));
  expect(outlines.every(d => d?.includes("C"))).toBe(true);
  await expect(button(page, "Vis baksiden")).toHaveCount(0);
  await expect(puzzle).not.toContainText(/jakken|spilledåsen/i);
  expect((await readSave(page)).minner.key).toBe(false);
  await matchOne(true);
  await expect(puzzle.locator("button:disabled")).toHaveCount(1);
  await button(page, "Lukk").click();
  await page.reload();
  await wake(page);
  await button(page, "Huset").click();
  await button(page, "Gå inn i huset").click();
  await button(page, "Bildepuslespill").click();
  await expect(puzzle.locator("button:disabled")).toHaveCount(1);
  for (let i = 0; i < 10; i++) await matchOne(false);
  const finished = page.getByRole("dialog", { name: "Huset", exact: true });
  await expect(finished).toBeVisible();
  await expect(finished).not.toContainText(/Et helt minne|12 av 12 på plass/);
  await expect(puzzle.getByRole("img", { name: /nordlyset/ })).toBeVisible();
  await expect(puzzle.locator(".puzzle__front .puzzle__turn")).toBeVisible();
  const cuts = puzzle.locator(".puzzle__front .puzzle__cuts path").last();
  const front = await cuts.getAttribute("d");
  expect(front).toBeTruthy();
  expect((await readSave(page)).minner.jacketClue).toBe(false);
  await button(page, "Vis baksiden").click();
  await expect(button(page, "Vis forsiden")).toBeVisible();
  await expect(page.locator("#puzzle-note")).toHaveAttribute("aria-hidden", "false");
  await expect(finished).not.toContainText(/Et helt minne|12 av 12 på plass/);
  await expect(page.locator("#puzzle-note img")).toHaveAttribute("src", /puzzle-letter.svg$/);
  await expect(page.locator("#puzzle-note .puzzle__cuts path").last()).toHaveAttribute("d", front!);
  await expect(page.locator("#puzzle-note .puzzle__cuts g")).toHaveAttribute("transform", "translate(400 0) scale(-1 1)");
  await button(page, "Vis forsiden").click();
  await expect(button(page, "Vis baksiden")).toBeVisible();
  await button(page, "Legg på nytt").click();
  await expect(page.getByRole("dialog", { name: "På arbeidsbenken" })).toContainText("0 av 12 på plass");
  await button(page, "Lukk").click();
  await expect(button(page, "Den rutete jakka")).toBeVisible();
  expect((await readSave(page)).minner).toMatchObject({ decorated: true, jacketClue: true, key: false });
});

test("Ani kan gå til toget, sende det av sted og besøke huset uten å miste posisjonen", async ({ page }) => {
  await enterPowered(page);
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
  await button(page, "Bildepuslespill").click();
  await button(page, "Se hele bildet").click();
  await expect(button(page, "Vis brikkene")).toBeVisible();
  await button(page, "Lukk").click();
  await expect(page.getByRole("main", { name: "Adis verksted" })).toBeVisible();
  await button(page, "Gå ut i snøen").click();
  await expect(button(page, "Gå inn i huset")).toBeVisible();
  await click(270, 525);
  await expect(button(page, "Gå inn i huset")).toHaveCount(0);
  await button(page, "Slik spiller du").click();
  await expect(button(page, "Spill av opptaket")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Ta en liten pause" })).toBeVisible();
  await button(page, "Lukk").click();
  await page.reload();
  await wake(page);
  await expect(button(page, "Huset")).toBeVisible();
  expect((await readSave(page)).settings.paused).toBe(true);
  await button(page, "Tilbake til universet").click({ delay: 950 });
  await expect(page).toHaveURL(/\/univers$/);
});

test("messingnøkkelen husker halve omdreininger og avslører brevet først ved full opptrekking", async ({ page }) => {
  test.setTimeout(55000);
  await enterPowered(page);
  await takeHouseKey(page);
  await button(page, "Spilledåsen").click();
  await button(page, "Åpne spilledåsen").click();
  const dialog = page.getByRole("dialog", { name: "Adi sin spilledåse", exact: true });
  const adi = dialog.getByRole("img", { name: /Adi i blå dress med en rød rose/ });
  const key = button(page, "Trekk opp spilledåsen");
  const stop = button(page, "Stopp melodien");
  const reason = dialog.locator(".letter__reason");
  await expect(dialog).toContainText("Den lille trefiguren er meg");
  await expect(dialog).toContainText("kan jeg alltid danse for deg");
  await expect(dialog).toContainText("God jul, min kjære.");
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
  await expect.poll(async () => (await readSave(page)).minner.reasons).toEqual([expect.stringMatching(/^reason-\d+$/)]);
  await expect(dialog).not.toContainText("Den lille trefiguren er meg");
  await expect(stop).toHaveCount(0, { timeout: 18000 });
  await expect(adi.locator(".clockmaker__offer")).toHaveCSS("animation-name", "none");
  await expect(reason).toHaveCount(0);
  await expect(dialog.getByText("Til Ani", { exact: true })).toBeVisible();
  await button(page, "Lukk").click();
  await button(page, "Åpne spilledåsen").click();
  await expect(dialog).toContainText("Til Ani");
  await expect(dialog).not.toContainText("Den lille trefiguren er meg");
  await expect(reason).toHaveCount(0);
  await button(page, "Les historien").click();
  await expect(dialog).toContainText("Den lille trefiguren er meg");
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
  await enterPowered(page);
  const open = async () => {
    await button(page, "Spilledåsen").click();
    await button(page, "Åpne spilledåsen").click();
  };
  await takeHouseKey(page);
  await open();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("God jul, min kjære.");
  await expect(button(page, "Sett inn nøkkelen")).toBeVisible();
  await page.reload();
  await wake(page);
  await open();
  await expect(dialog).not.toContainText("God jul, min kjære.");
  await button(page, "Les historien").click();
  await expect(dialog).toContainText("God jul, min kjære.");
  await button(page, "Sett inn nøkkelen").press("Enter");
  for (let i = 0; i < 4; i++) await button(page, "Trekk opp spilledåsen").press("Space");
  await expect(dialog.locator(".letter__reason")).toHaveText(/^“.+”$/);
  await expect(dialog).toContainText("Melodien kunne ikke spilles");
  await button(page, "Lukk").click();
});

test("jakkelomma gir nøkkelen, og først når Ani setter den inn åpnes skrinet", async ({ page }) => {
  await enterPowered(page);
  await button(page, "Spilledåsen").click();
  await button(page, "Åpne spilledåsen").click();
  const dialog = page.getByRole("dialog");
  const wind = button(page, "Trekk opp spilledåsen");
  const insert = button(page, "Sett inn nøkkelen");
  const letter = dialog.locator(".box-letter");
  await expect(dialog).not.toContainText(/puslespill|arbeidsbenk|jakka|jakken|snu bildet/i);
  await expect(dialog).not.toContainText(/1896|Tilbake til kartet|Vis konvolutten|Les historien/);
  await expect(dialog.getByAltText("Lukket spilledåse")).toBeVisible();
  await expect(page.locator(".winter__stump")).toHaveCount(1);
  const miniature = page.locator(".winter__miniature");
  await expect(miniature).toHaveCount(0);
  await expect(wind).toHaveCount(0);
  await expect(insert).toHaveCount(0);
  await expect(letter).toContainText("kan jeg alltid danse for deg");
  await letter.click();
  await expect(letter).toContainText("Til Ani");
  await letter.press("Space");
  await expect(letter).toContainText("Den lille trefiguren er meg");
  await expect(button(page, "Gå til huset")).toHaveCount(0);
  await button(page, "Låst spilledåse. Nøkkelen mangler.").press("Enter");
  await expect(dialog.locator(".closed-box__lock")).toHaveAttribute("data-rattle", "true");
  await dialog.locator(".box-scene").click();
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(button(page, "Åpne spilledåsen")).toBeVisible();
  await button(page, "Huset").click();
  await button(page, "Gå inn i huset").click();
  await findJacketKey(page);
  await expect(button(page, "Ta med nøkkelen")).toHaveCount(0);
  await button(page, "Gå ut i snøen").click();
  await button(page, "Spilledåsen").click();
  await button(page, "Åpne spilledåsen").click();
  await expect(insert).toBeVisible({ timeout: 8000 });
  await expect(dialog.getByAltText("Lukket spilledåse")).toBeVisible();
  await expect(wind).toHaveCount(0);
  await expect(letter).toContainText("Til Ani");
  await dialog.locator(".closed-box__socket").click();
  await expect(dialog.getByAltText("Åpen spilledåse")).toBeVisible();
  await expect(page.locator(".winter__stump")).toHaveCount(0);
  await expect(miniature).toBeVisible();
  await expect(miniature).toHaveCSS("pointer-events", "none");
  await expect(wind).toBeVisible();
  await expect(button(page, "Stopp melodien")).toHaveCount(0);
  await expect(letter.locator(".letter__reason")).toHaveCount(0);
  await page.reload();
  await wake(page);
  await expect(miniature).toBeVisible();
  await button(page, "Spilledåsen").click();
  await button(page, "Åpne spilledåsen").click();
  await expect(insert).toHaveCount(0);
  await expect(wind).toBeVisible();
});

test.describe("berøring", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: "reduce" });

  test("Freia kan møte snøkaninen på mobil og gå videre uten å endre lagringen", async ({ page }) => {
    test.setTimeout(65000);
    // Choose the earliest possible first visit without changing the game's clock.
    const save = newSave();
    save.universe = { entered: true };
    save.settings.paused = true;
    Object.assign(save.minner, { gift: true, power: true, rabbitFed: true });
    await page.addInitScript(data => {
      Math.random = () => 0;
      localStorage.setItem("ani_2026_universe", JSON.stringify(data));
    }, save);
    await enterPowered(page);
    const before = await readSave(page);
    const stage = (await page.locator(".winter__stage").boundingBox())!;
    await page.touchscreen.tap(stage.x + 792 * stage.width / world.width, stage.y + 298 * stage.height / world.height);
    const hearts = page.getByText("Freia og snøkaninen snuser på hverandre.", { exact: false });
    await expect(hearts).toHaveCount(1, { timeout: 48000 });
    await button(page, "Toget").tap();
    await expect(hearts).toHaveCount(0);
    await expect(button(page, "Besøk perrongen")).toBeVisible({ timeout: 8000 });
    expect((await readSave(page)).minner).toEqual(before.minner);
  });

  test("julekulene viser bare plasserte postkort, også med en eldre lagring", async ({ page }) => {
    await enterPowered(page);
    const tree = button(page, "Reiseminner i juletreet");
    await expect(tree).toHaveCount(0);
    await button(page, "Toget").tap();
    await button(page, "Besøk perrongen").tap();
    await button(page, "Åpne reiseminnene").tap();
    for (const i of [4, 0]) {
      await button(page, timeline[i].country).tap();
      await button(page, "Stopp " + (i + 1)).tap();
    }
    await button(page, "Lukk").tap();
    const before = await readSave(page);
    const stage = (await page.locator(".winter__stage").boundingBox())!;
    await page.touchscreen.tap(stage.x + 675 * stage.width / world.width, stage.y + 433 * stage.height / world.height);
    await page.getByRole("textbox").fill("W".repeat(28));
    await page.setViewportSize({ width: 660, height: 320 });
    await expect(button(page, "Graver")).toBeInViewport();
    await expect.poll(() => page.locator(".gold-star__area").evaluate(area =>
      area.scrollWidth <= area.clientWidth && area.scrollHeight <= area.clientHeight
    )).toBe(true);
    await button(page, "Lukk").tap();
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(tree).toBeInViewport();
    const items = ornamentsFor(before.minner.stations);
    expect(items).toHaveLength(2);
    for (const { x, y, trip } of items) {
      await page.touchscreen.tap(stage.x + x * stage.width / world.width, stage.y + y * stage.height / world.height);
      await expect(page.getByRole("heading")).toHaveText(trip.country);
      await expect(page.locator("dialog time")).toHaveText(postmark(trip));
      await button(page, "Se hele bildet").tap();
      await expect(button(page, "Vis julekulen")).toBeInViewport();
      await button(page, "Neste minne").tap();
      await expect(page.getByRole("heading")).toHaveText(items.find(o => o.trip !== trip)!.trip.country);
      await button(page, "Forrige minne").tap();
      await expect(page.getByRole("heading")).toHaveText(trip.country);
      await button(page, "Lukk").tap();
    }
    expect((await readSave(page)).minner).toEqual(before.minner);
    await expect(button(page, "Besøk perrongen")).toBeVisible();
  });

  test("postkort på mobil kan forstørres og plasseres uten å dra", async ({ page }) => {
    await enter(page);
    await button(page, "Toget").tap();
    await button(page, "Besøk perrongen").tap();
    const first = button(page, timeline[0].country);
    await expect(page.locator(".express-stops time")).toHaveText(timeline.map(postmark));
    await expect(page.locator(".express-card")).toHaveCount(7);
    await expect(page.locator(".express-card").last()).toBeInViewport();
    await first.tap();
    await expect(page.locator(".express-message")).not.toContainText(postmark(timeline[0]));
    await first.tap();
    await expect(page.locator(".express-photo img")).toBeVisible();
    await expect(page.locator(".express-photo time")).toHaveCount(0);
    await button(page, "Tilbake til tidslinjen").tap();
    await button(page, "Stopp 1").tap();
    await page.setViewportSize({width: 844, height: 390});
    for (const [i, trip] of timeline.entries()) {
      if (i === 0) continue;
      await button(page, trip.country).tap();
      await button(page, "Stopp " + (i + 1)).tap();
    }
    await expect(button(page, "Ta med Freia")).toBeInViewport();
    await button(page, "Ta med Freia").tap();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect.poll(async () => (await readSave(page)).minner.stations).toHaveLength(timeline.length);
  });

  test("Freia legger seg på ryggen etter tre trykk og reiser seg selv", async ({ page }) => {
    await enter(page);
    const pet = button(page, "Klapp Freia");
    const sitting = (await pet.boundingBox())!;
    for (let i = 0; i < 3; i++) await pet.tap();
    await expect(pet).toHaveAttribute("data-rolling", "");
    expect((await pet.boundingBox())!.width).toBeGreaterThan(sitting.width);
    await expect(pet).not.toHaveAttribute("data-rolling", "");
    expect((await pet.boundingBox())!.width).toBe(sitting.width);
  });

  test("kameraet følger katten til spilledåsen og tilbake fra kanten", async ({ page }) => {
    await enterPowered(page);
    const stage = page.locator(".winter__stage");
    const before = (await stage.boundingBox())!;
    await button(page, "Spilledåsen").tap();
    await expect(button(page, "Åpne spilledåsen")).toBeVisible({ timeout: 8000 });
    expect((await stage.boundingBox())!.x).toBeLessThan(before.x);
    await button(page, "Åpne spilledåsen").tap();
    const key = button(page, "Trekk opp spilledåsen");
    await expect(page.getByRole("dialog")).toContainText("Den lille trefiguren er meg");
    await expect(key).toHaveCount(0);
    await button(page, "Lukk").tap();
    await button(page, "Huset").tap();
    await button(page, "Gå inn i huset").tap();
    await findJacketKey(page);
    await button(page, "Gå ut i snøen").tap();
    await button(page, "Spilledåsen").tap();
    await button(page, "Åpne spilledåsen").tap();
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
    await expect(page.getByRole("dialog")).toContainText("Den lille trefiguren er meg");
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
    expect((await readSave(page)).settings.paused).toBe(true);
    await expect(button(page, "Åpne spilledåsen")).toBeVisible();
    await button(page, "Huset").tap();
    await expect(button(page, "Gå inn i huset")).toBeVisible({ timeout: 8000 });
    await page.setViewportSize({ width: 844, height: 390 });
    await button(page, "Gå inn i huset").tap();
    await expect(button(page, "Ta med nøkkelen")).toHaveCount(0);
    expect((await readSave(page)).minner.unlocked).toBe(true);
    await button(page, "Bildepuslespill").tap();
    await button(page, "Legg på nytt").tap();
    const tiles = page.getByRole("group", { name: "Bildepuslespill" }).getByRole("button");
    await tiles.nth(0).tap();
    await expect(tiles.nth(0)).toHaveAttribute("aria-pressed", "true");
    await tiles.nth(1).tap();
    await expect(page.getByRole("button", { pressed: true })).toHaveCount(0);
    await button(page, "Lukk").tap();
    await button(page, "Gå ut i snøen").tap();
    await expect(button(page, "Gå inn i huset")).toBeVisible();
  });

  test("gaven, brevet og oppvåkningen virker med berøring og redusert bevegelse", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 844 });
    await arrive(page);
    for (let i = 0; i < 5; i++) await button(page, "Åpne gaven til Ani").tap();
    const letter = button(page, "Brett sammen brevet fra Adi");
    await expect(letter).toBeVisible();
    await expect(letter).toHaveCSS("animation-name", "none");
    await letter.tap();
    await expect(button(page, "Klapp Freia")).toBeVisible();
    const envelope = button(page, "Les brevet fra Adi");
    await expect(envelope).toBeInViewport({ ratio: .99 });
    await envelope.tap();
    await letter.tap();
    await button(page, "Legg Freia i esken").tap();
    await button(page, "Vekk Freia").tap();
    await button(page, "Vekk Freia").tap();
    await expect(button(page, "Klapp Freia")).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("snarveien fører Freia tilbake til esken uten å legge henne", async ({ page }) => {
    await enter(page);
    await button(page, "Spilledåsen").tap();
    await expect(button(page, "Åpne spilledåsen")).toBeVisible({ timeout: 8000 });
    await button(page, "Gå tilbake til esken").tap();
    await expect(button(page, "Les brevet fra Adi")).toBeInViewport({ ratio: .99, timeout: 8000 });
    await expect(button(page, "Klapp Freia")).toBeVisible();
    await button(page, "Legg Freia i esken").tap();
    await expect(button(page, "Vekk Freia")).toBeVisible();
  });
});
