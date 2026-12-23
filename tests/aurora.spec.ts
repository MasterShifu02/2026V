import { expect, test, type Page } from "@playwright/test";
import { seatY } from "../src/planets/minner/map/forest/lake";
import { benchScene, jumpPose } from "../src/planets/minner/map/forest/benchScene";
import { ForestJourney } from "../src/planets/minner/map/forest/journey";
import { IceStory, question } from "../src/planets/minner/map/forest/iceStory";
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
  expect(view.phase).toBe("seated");
  expect(benchScene(view.phase, view.elapsed).benchY).toBeCloseTo(seatY);
  expect(walk.facing).toBe("north");
  walk.keys.add("ArrowUp");
  view.advance(walk, .016, 2, true, () => {});
  expect(view.phase).toBe("trail");
});

test("kamerabytte skjer i mørket, og potene lander før nordlyset våkner", () => {
  for (const phase of ["arriving", "leaving"] as const) {
    let previous = benchScene(phase, 0);
    let cuts = 0;
    for (let i = 1; i <= 120; i++) {
      const shot = benchScene(phase, i / 20);
      if (shot.lakeside !== previous.lakeside) {
        cuts++;
        expect(shot.veil).toBeGreaterThan(.99);
        expect(previous.veil).toBeGreaterThan(.99);
      }
      previous = shot;
    }
    expect(cuts).toBe(1);
  }
  expect(jumpPose(.35, false).feet).toBeLessThan(0);
  expect(jumpPose(.5, false).feet).toBe(0);
  expect(jumpPose(.44, true).feet).toBe(118);
  expect(benchScene("arriving", 3.6).light).toBeLessThan(.15);
  expect(benchScene("arriving", 5.9).light).toBe(1);
});

test("Freia fullfører begge hoppene og følger deretter ruten hjem", () => {
  const view = new ForestJourney();
  const walk = new Walk();
  walk.position = { x: gate.x, y: lake };
  let time = 0, steps = 0;
  function advance(frames: number) {
    for (let i = 0; i < frames; i++) {
      time += .04;
      view.advance(walk, .04, time, false, effect => { if (effect === "snow") steps++; });
    }
  }
  advance(1);
  walk.keys.add("ArrowUp");
  advance(80);
  expect(view.phase).toBe("arriving");
  expect(walk.position.y).toBe(lake);
  walk.keys.clear();
  advance(70);
  expect(view.phase).toBe("seated");
  walk.pet(time);
  walk.go(start);
  advance(1);
  expect(view.turned).toBeTruthy();
  const firstStep = walk.position;
  advance(55);
  expect(view.phase).toBe("leaving");
  expect(walk.position).toEqual(firstStep);
  expect(steps).toBe(1);
  advance(15);
  expect(view.phase).toBe("trail");
  expect(walk.position.y).toBeLessThan(firstStep.y);
  expect(walk.path[walk.path.length - 1]).toEqual(start);
});

test("spørsmålet vises i ti sekunder og tar pause mens kvitteringen er åpen", () => {
  const ice = new IceStory();
  ice.advance(7.9);
  expect(ice.message).toBe("");
  ice.advance(.1);
  expect(ice.message).toBe(question);
  ice.advance(5);
  ice.reading = true;
  ice.advance(60);
  expect(ice.age).toBe(5);
  ice.reading = false;
  ice.advance(4.9);
  expect(ice.message).toBe(question);
  ice.advance(.1);
  expect(ice.message).toBe("");
  ice.reading = true;
  ice.advance(3);
  ice.reading = false;
  ice.advance(3);
  expect(ice.message).toBe("");
});

test("spørsmålet vises bare én gang per besøk, også hvis lappen leses først", () => {
  const view = new ForestJourney();
  const walk = new Walk();
  walk.position = { x: gate.x, y: lake };
  view.advance(walk, .04, 1, true, () => {});
  view.ice.reading = true;
  view.ice.advance(35);
  view.ice.reading = false;
  view.ice.advance(8);
  expect(view.ice.message).toBe(question);
  view.ice.advance(10);
  expect(view.ice.message).toBe("");
  walk.keys.add("ArrowUp");
  view.advance(walk, .04, 2, true, () => {});
  walk.keys.clear();
  walk.position = { x: gate.x, y: lake };
  view.advance(walk, .04, 3, true, () => {});
  expect(view.ice.message).toBe("");
  view.ice.advance(14);
  expect(view.ice.message).toBe(question);
});

async function wake(page: Page, power = false) {
  await page.addInitScript(powered => {
    localStorage.setItem("minner_guest_names", JSON.stringify({ creator: "Adi", recipient: "Ani", pet: "Freia" }));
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
  expect((await readSave(page)).minner.shadowSeen).toBe(false);
  await expect(page.getByRole("button", { name: "Klapp Freia" })).toBeVisible();
});

test("kassetten på benken starter ved trykk og stopper når Freia går", async ({ page }) => {
  test.setTimeout(60000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await wake(page);
  await page.keyboard.down("ArrowDown");
  const radio = page.getByRole("button", { name: /Kassettspiller.*Vintervann/ });
  await expect(radio).toBeEnabled({ timeout: 40000 });
  await page.keyboard.up("ArrowDown");
  const audio = page.locator(".hike-moment audio");
  await expect(audio).toHaveJSProperty("paused", true);
  await radio.click();
  await expect(radio).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => audio.evaluate((a: HTMLAudioElement) => a.currentTime)).toBeGreaterThan(2.3);
  await radio.click();
  await expect(audio).toHaveJSProperty("paused", true);
  await radio.press("Space");
  await expect(audio).toHaveJSProperty("paused", false);
  const tape = await audio.elementHandle();
  await page.keyboard.down("ArrowUp");
  await expect(page.locator(".winter__forest")).toHaveAttribute("data-view", "trail");
  await page.keyboard.up("ArrowUp");
  await expect(audio).toHaveCount(0);
  expect(await tape.evaluate(el => (el as HTMLAudioElement).paused)).toBe(true);
});

test("første besøk på isen lagres først etter at kvitteringen er lukket og kalven har kommet frem", async ({ page }) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.install({ time: new Date("2026-12-14T00:00:00Z") });
  await wake(page);
  await page.keyboard.down("ArrowDown");
  const forest = page.locator(".winter__forest");
  await expect(forest).toBeVisible();
  await page.clock.pauseAt(new Date("2026-12-14T00:01:00Z"));
  await page.clock.runFor(22000);
  await page.keyboard.up("ArrowDown");
  await expect(forest).toHaveAttribute("data-view", "lake");
  await page.getByRole("button", { name: "Åpne lappen på benken" }).click();
  await page.clock.runFor(25000);
  const before = (await readSave(page)).minner;
  expect(before.fawnSeen).toBe(false);
  await page.keyboard.press("Escape");
  await page.clock.runFor(13000);
  expect((await readSave(page)).minner.fawnSeen).toBe(false);
  await page.clock.runFor(6000);
  expect((await readSave(page)).minner).toEqual({ ...before, fawnSeen: true });
});

test("med redusert bevegelse endres selve isen bare ved ny tekst", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.install({ time: new Date("2026-12-14T00:00:00Z") });
  await wake(page);
  await page.keyboard.down("ArrowDown");
  const forest = page.locator(".winter__forest");
  await expect(forest).toBeVisible();
  await page.clock.pauseAt(new Date("2026-12-14T00:01:00Z"));
  await page.clock.runFor(16500);
  await page.keyboard.up("ArrowDown");
  await expect(forest).toHaveAttribute("data-view", "lake");
  expect((await readSave(page)).minner.shadowSeen).toBe(false);
  const pixels = () => forest.locator("canvas").evaluate((canvas: HTMLCanvasElement) => {
    const patch = document.createElement("canvas");
    patch.width = 460;
    patch.height = 140;
    patch.getContext("2d")!.drawImage(canvas, 230 - canvas.width / 2, -Math.round(canvas.height * .58));
    return patch.toDataURL();
  });
  const before = await pixels();
  await page.clock.runFor(8500);
  const invitation = await pixels();
  expect(invitation !== before).toBeTruthy();
  await page.clock.runFor(2000);
  expect(await pixels() === invitation).toBeTruthy();
  await page.getByRole("button", { name: "Åpne lappen på benken" }).click();
  await page.clock.runFor(15000);
  await page.keyboard.press("Escape");
  expect(await pixels() === invitation).toBeTruthy();
  await page.clock.runFor(2200);
  expect(await pixels() === invitation).toBeTruthy();
  await page.clock.runFor(5600);
  expect(await pixels() === before).toBeTruthy();
});

test.describe("på mobil", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
  test("første skogstur lagrer bare skyggen og beholder fremdriften ved retur", async ({ page }) => {
    test.setTimeout(95000);
    await wake(page);
    const before = await readSave(page);
    const forest = page.locator(".winter__forest");
    await page.touchscreen.tap(242, 823);
    await expect(forest).toHaveAttribute("data-view", "arriving", { timeout: 30000 });
    await expect(forest.locator(".winter__cat")).toBeDisabled();
    await expect(forest.locator(".hike-slip")).toBeDisabled();
    const ice = forest.locator('[role=status][lang=en]');
    await expect(ice).toBeEmpty();
    await page.touchscreen.tap(192, 350);
    await expect(forest).toHaveAttribute("data-view", "lake", { timeout: 11000 });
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
    await expect(ice).toBeEmpty();
    await page.keyboard.down("ArrowUp");
    await page.keyboard.up("ArrowUp");
    await page.keyboard.press("Escape");
    await expect(receipt).toHaveCount(0);
    await expect(forest).toHaveAttribute("data-view", "lake");
    await expect(ice).toHaveText("wanna go for a hike?", { timeout: 11000 });
    await expect(ice).toBeEmpty({ timeout: 13500 });
    await slip.tap();
    await receipt.getByRole("button", { name: "Lukk kvitteringen" }).tap();
    await expect(ice).toBeEmpty();
    await page.touchscreen.tap(192, 350);
    await expect(forest).toHaveAttribute("data-view", "leaving");
    await page.keyboard.press("k");
    await expect(forest).toHaveAttribute("data-view", "trail");
    await expect(page.locator(".winter__stage")).toBeVisible({ timeout: 36000 });
    await expect(cat).toBeVisible();
    await expect(forest).toHaveCount(0);
    await expect(page.locator(".winter")).toHaveAttribute("data-phase", "dormant");
    expect((await readSave(page)).minner).toEqual({ ...before.minner, shadowSeen: true });
  });
});

test.describe("gulrotposen", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: "reduce" });

  test("Freia henter én gulrot ved vannet og mater kaninen uten strøm", async ({ page }) => {
    test.setTimeout(115000);
    await wake(page);
    const button = (name: string) => page.getByRole("button", { name, exact: true });
    const bag = button("Ta en gulrot fra posen");
    const give = button("Legg gulroten ved sporene i snøen");
    await expect(give).toHaveCount(0);
    await page.keyboard.down("ArrowDown");
    await expect(bag).toBeEnabled({ timeout: 40000 });
    await page.keyboard.up("ArrowDown");
    await bag.tap();
    await expect(bag).toBeDisabled();
    await expect.poll(async () => (await readSave(page)).minner.carrot).toBe("carried");
    await page.touchscreen.tap(195, 340);
    await expect(page.locator(".winter__stage")).toBeVisible({ timeout: 40000 });
    await button("Huset").tap();
    await expect(button("Prøv døra")).toBeVisible({ timeout: 11000 });
    await give.tap();
    await expect.poll(async () => (await readSave(page)).minner.carrot).toBe("snow");
    // Returning after a reload must leave the carrot in the snow, not skip the first meal.
    await page.reload();
    await button("Vekk Freia").tap();
    await button("Vekk Freia").tap();
    await button("Huset").tap();
    await expect(button("Prøv døra")).toBeVisible({ timeout: 11000 });
    await button("Gå tilbake til gulroten").tap();
    await expect(page.getByText("Snøkaninen spiser gulroten.")).toBeAttached({ timeout: 9500 });
    expect((await readSave(page)).minner.rabbitFed).toBe(false);
    await expect.poll(async () => (await readSave(page)).minner).toMatchObject({ rabbitFed: true, carrot: "bag" });
    await expect(page.getByText("Freia og snøkaninen snuser", { exact: false })).toBeAttached();
    await page.reload();
    await expect(button("Vekk Freia")).toBeVisible();
    expect((await readSave(page)).minner.rabbitFed).toBe(true);
  });
});
