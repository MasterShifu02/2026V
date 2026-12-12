import { expect, test, type Page } from "@playwright/test";
import { mysteryFor, starlight } from "../src/planets/minner/warp/mysteries";

const trip = (page: Page) => page.getByRole("dialog", { name: "På vei til Minner" });
const skip = (page: Page) => page.getByRole("button", { name: "Hopp over reisen" });

async function selectMinner(page: Page, opened = false) {
  await page.addInitScript((hasGift) => {
    sessionStorage.setItem("ani_site_access", "granted");
    sessionStorage.setItem("ani_escape_ticket_granted", "granted");
    localStorage.setItem("ani_music_paused", "true");
    if (hasGift) {
      localStorage.setItem("ani_minner_freia_gift", "opened");
      localStorage.setItem("ani_minner_winter_warp_seen", "night-wide");
    }
  }, opened);
  await page.goto("univers");
  await page.getByRole("button", { name: "Aktiver inngangen til Minner" }).click();
}

test("reisen beholder stjernene og gir også tidligere reisende hele den nye nattreisen", async ({ page }) => {
  await page.setViewportSize({ width: 864, height: 540 });
  await page.clock.install({ time: new Date("2026-12-24T12:00:00Z") });
  await page.addInitScript(() => localStorage.setItem("ani_minner_winter_warp_seen", "night"));
  await selectMinner(page);
  await page.clock.pauseAt(new Date("2026-12-24T12:00:12Z"));
  const stars = await page.locator("#starfield").evaluate((sky: HTMLCanvasElement) => {
    const pixels = sky.getContext("2d")!.getImageData(0, 0, sky.width, sky.height).data;
    const bright: number[] = [];
    for (let i = 0; i < pixels.length; i += 4) if (pixels[i] > 55) bright.push(i);
    return bright;
  });
  expect(stars.length).toBeGreaterThan(50);
  await page.getByText("Reis til planeten").press("Enter");
  await page.clock.fastForward(1440);
  await expect(page).toHaveURL(/\/minner\/vinterkart$/);
  const matching = await trip(page)
    .locator("canvas")
    .evaluate((sky: HTMLCanvasElement, points) => {
      const pixels = sky.getContext("2d")!.getImageData(0, 0, sky.width, sky.height).data;
      return points.filter((i) => pixels[i] > 40).length / points.length;
    }, stars);
  expect(matching).toBeGreaterThan(0.9);
  await page.clock.fastForward(15000);
  await expect(trip(page)).toBeVisible();
  await page.clock.resume();
  await page.keyboard.press("Escape");
  await expect(trip(page)).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem("ani_minner_winter_warp_seen"))).toBe("night");
});

test("høyst ett mysterium trekkes på en tur, og bare The Void slukker hele himmelen", () => {
  const rolls = Array.from({ length: 100 }, (_, i) => mysteryFor((i + 0.5) / 100));
  expect(rolls.slice(0, 28).every((value) => !value)).toBe(true);
  expect(rolls.filter((value) => !value)).toHaveLength(68);
  expect(rolls.filter((value) => value === "giant")).toHaveLength(16);
  expect(rolls.filter((value) => value === "otherTrain")).toHaveLength(6);
  expect(rolls.filter((value) => value === "void")).toHaveLength(10);
  for (const event of new Set(rolls)) {
    expect(starlight(event, 2)).toBe(1);
    expect(starlight(event, 4)).toBe(event === "void" ? 0 : 1);
    expect(starlight(event, 5)).toBe(1);
  }
});

test("Esc før avreise hopper til start uten å åpne gaven eller legge til et mellomstopp", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url()));
  await selectMinner(page);
  await page.getByText("Reis til planeten").press("Enter");
  await expect(skip(page)).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/\/minner\/vinterkart$/);
  await expect(trip(page)).toHaveCount(0);
  await expect(page.getByRole("status")).toHaveText("Trykk på gaven til Ani.");
  expect(await page.evaluate(() => localStorage.getItem("ani_minner_winter_warp_seen"))).toBeNull();
  expect(requests.some((url) => url.endsWith("arrival.webp"))).toBe(false);
  await page.goBack();
  await expect(page).toHaveURL(/\/univers$/);
  await page.goForward();
  await expect(page.getByRole("button", { name: "Åpne gaven til Ani" })).toBeVisible();
  await expect(trip(page)).toHaveCount(0);
});

test("hvis en kartfil mangler kan Ani laste inn på nytt uten å miste gaven", async ({ page }) => {
  // The extra forest on wide screens must never cover the retry button.
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.route("**/freia-walk.webp", (route) => route.abort(), { times: 1 });
  await selectMinner(page);
  await page.getByText("Reis til planeten").click();
  await expect(page.getByRole("alert")).toContainText("Kartet kunne ikke lastes");
  await expect(trip(page)).toHaveCount(0);
  await page.getByRole("button", { name: "Prøv igjen" }).click({ timeout: 5000 });
  await expect(page.getByRole("button", { name: "Åpne gaven til Ani" })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("ani_minner_winter_warp_seen"))).toBeNull();
});

async function delayMap(page: Page) {
  let release!: () => void;
  const download = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/freia-sleep.webp", async (route) => {
    await download;
    await route.continue();
  });
  return release;
}

test("en sen kartfil kan fortsatt komme frem mens toget er i snøen etter tolv sekunder", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-24T12:00:00Z") });
  const release = await delayMap(page);
  await selectMinner(page, true);
  await page.clock.pauseAt(new Date("2026-12-24T12:00:12Z"));
  await page.getByText("Reis til planeten").press("Enter");
  await page.clock.fastForward(1300);
  await expect(page).toHaveURL(/\/minner\/vinterkart$/);
  await page.clock.fastForward(11200);
  await expect(trip(page)).toBeVisible();
  release();
  await page.clock.resume();
  await expect(trip(page)).toHaveCount(0);
  await expect(page.getByRole("status")).toContainText("Freia sover i esken");
});

test("reisen venter på et tregt kart og et trykk for å hoppe over vekker ikke Freia", async ({ page }) => {
  const release = await delayMap(page);
  await selectMinner(page, true);
  await page.getByText("Reis til planeten").click();
  await expect(page).toHaveURL(/\/minner\/vinterkart$/);
  await skip(page).click();
  await expect(trip(page)).toBeVisible();
  release();
  await expect(trip(page)).toHaveCount(0);
  await expect(page.getByRole("status")).toContainText("Freia sover i esken");
  await page.getByRole("button", { name: "Vekk Freia" }).click();
  await expect(page.getByRole("status")).toContainText("gjesper");
  expect(await page.evaluate(() => localStorage.getItem("ani_music_paused"))).toBe("true");
});

test("tilbake under reisen avbryter kameraet og frigjør universet", async ({ page }) => {
  await selectMinner(page);
  await page.getByText("Reis til planeten").click();
  await expect(page).toHaveURL(/\/minner\/vinterkart$/);
  await expect(trip(page)).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/univers$/);
  await expect(trip(page)).toHaveCount(0);
  await page.getByRole("button", { name: "Aktiver inngangen til Minner" }).click();
  await expect(page.getByText("Reis til planeten")).toBeEnabled();
});

test.describe("berøring", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test("en ny tur går rett til esken med sovende Freia, også etter rotasjon", async ({ page }) => {
    await selectMinner(page, true);
    await page.getByText("Reis til planeten").tap();
    await expect(trip(page)).toBeVisible();
    await page.setViewportSize({ width: 844, height: 390 });
    await expect(trip(page)).toHaveCount(0, { timeout: 14500 });
    await expect(page.getByRole("button", { name: "Vekk Freia" })).toBeInViewport();
    await expect(page.getByRole("status")).toContainText("Freia sover i esken");
  });

  test("redusert bevegelse bruker den korte overgangen, også uten Web Audio", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => Object.defineProperty(window, "AudioContext", { value: undefined }));
    await selectMinner(page);
    await page.getByText("Reis til planeten").tap();
    await expect(trip(page)).toBeVisible();
    await expect(trip(page)).toHaveCount(0, { timeout: 3500 });
    await expect(page.getByRole("status")).toHaveText("Trykk på gaven til Ani.");
    expect(await page.evaluate(() => localStorage.getItem("ani_minner_winter_warp_seen"))).toBeNull();
  });
});

// Render through the browser's audio engine without waiting for the train
// or depending on speakers, system volume or the wall clock.
test("stille etter stempelet, så fløyta, toglydene og tonen fra spilledåsen", async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.setItem("ani_site_access", "granted");
    sessionStorage.setItem("ani_escape_ticket_granted", "granted");
    class Capture extends OfflineAudioContext {
      constructor() {
        super(1, 44100 * 18, 44100);
        Object.assign(window, { capture: this });
      }
      async resume() {}
      async close() {}
    }
    Object.defineProperty(window, "AudioContext", { value: Capture });
  });
  await page.goto("univers");
  await page.getByRole("button", { name: /inngangen til Minner/ }).click();
  await page.getByText("Reis til planeten").click();
  const levels = await page.evaluate(async () => {
    const audio = (window as Window & { capture?: OfflineAudioContext }).capture!;
    const result = await audio.startRendering();
    const data = result.getChannelData(0);
    const peak = (start: number, stop: number) =>
      data
        .subarray(Math.floor(start * 44100), Math.floor(stop * 44100))
        .reduce((a, b) => Math.max(a, Math.abs(b)), 0);
    return {
      stamp: peak(0.36, 0.64),
      quiet: peak(0.8, 2.18),
      whistle: peak(2.25, 3.1),
      train: peak(8.45, 10.31),
      chime: peak(11.84, 12.04),
      landing: peak(15.4, 17.8),
      max: peak(0, 18)
    };
  });
  expect(levels.stamp).toBeGreaterThan(0.01);
  expect(levels.train).toBeGreaterThan(0.01);
  expect(levels.landing).toBeGreaterThan(0.01);
  expect(levels.quiet).toBe(0);
  expect(levels.whistle).toBeGreaterThan(0.01);
  expect(levels.chime).toBeGreaterThan(0.04);
  expect(levels.max).toBeLessThan(1);
  await page.keyboard.press("Escape");
  await expect(trip(page)).toHaveCount(0);
});
