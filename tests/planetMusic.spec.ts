import { mockPrivate } from "./profile";
import { expect, test, type Page } from "@playwright/test";
import { newSave } from "../src/shared/storage/schema";

// Observe the browser's real media elements, including records played off-DOM.
type MusicWindow = Window & {
  score?: HTMLMediaElement;
  trainVoice?: HTMLMediaElement;
  record?: HTMLMediaElement;
  players?: Set<HTMLMediaElement>;
  volume?: AudioParam;
  departure?: string;
};

async function prepare(page: Page, paused = false) {
  const save = newSave();
  save.universe = { entered: true };
  save.minner.gift = save.minner.power = true;
  save.minner.unlocked = true;
  save.settings.paused = paused;
  await page.addInitScript(data => {
    localStorage.setItem("minner_guest_names", JSON.stringify({ creator: "Adi", recipient: "Ani", pet: "Freia" }));
    localStorage.setItem("ani_2026_universe", JSON.stringify(data));
    const state = window as MusicWindow;
    state.players = new Set();
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (this.src.endsWith("/polar-express.mp3")) {
        state.score = this;
        state.players!.add(this);
        state.departure ??= location.pathname;
      } else if (this.src.startsWith("blob:") && !document.querySelector(".workshop")) state.trainVoice = this;
      else if (this.src.startsWith("blob:") || this.src.includes("/audio/worlds/minner/") && !this.src.endsWith("/olomouc.m4a")) state.record = this;
      return play.call(this);
    };
    const connect = AudioContext.prototype.createMediaElementSource;
    AudioContext.prototype.createMediaElementSource = function (element) {
      const source = connect.call(this, element);
      source.connect = new Proxy(source.connect, {
        apply(target, node, args) {
          if (element.src.endsWith("/polar-express.mp3")) state.volume = args[0].gain;
          return Reflect.apply(target, node, args);
        }
      });
      return source;
    };
  }, save);
}

const score = (page: Page) => page.evaluate(() => {
  const { score, players, volume, departure } = window as MusicWindow;
  return { players: players!.size, paused: score?.paused, time: score?.currentTime, duration: score?.duration,
    volume: volume?.value, departure, loop: score?.loop };
});
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
async function wake(page: Page) {
  await button(page, "Vekk Freia").click();
  await button(page, "Vekk Freia").click();
  await expect(button(page, "Klapp Freia")).toBeVisible();
}

test("én lydstrøm fra billetten til verkstedet, også etter plateslutt og ved ny runde", async ({ page }) => {
  test.setTimeout(50000);
  await prepare(page);
  await page.goto("univers");
  await button(page, "Aktiver inngangen til Minner").click();
  expect((await score(page)).players).toBe(0);
  await page.getByText("Reis til planeten").click();
  await expect.poll(() => score(page)).toMatchObject({ players: 1, paused: false, loop: true, departure: expect.stringMatching(/\/univers$/) });
  await button(page, "Hopp over reisen").click();
  await wake(page);
  await expect.poll(async () => (await score(page)).volume).toBeCloseTo(.50, 3);
  expect((await score(page)).duration).toBeCloseTo(370, 0);
  await button(page, "Huset").click();
  await button(page, "Gå inn i huset").click();
  await button(page, "Adis platespiller").click();
  await expect.poll(async () => (await score(page)).paused).toBe(true);
  const stopped = (await score(page)).time!;
  await expect(button(page, "Adis platespiller")).toHaveAttribute("data-near", "true");
  expect((await score(page)).time).toBeCloseTo(stopped, 1);
  await page.evaluate(() => {
    const record = (window as MusicWindow).record!;
    record.currentTime = record.duration - .3;
  });
  await expect.poll(async () => (await score(page)).paused).toBe(false);
  expect((await score(page)).volume).toBeLessThan(.06);
  await expect.poll(async () => (await score(page)).time).toBeGreaterThan(stopped + .25);
  await expect.poll(async () => (await score(page)).volume).toBeCloseTo(.50, 3);
  await page.evaluate(() => {
    const audio = (window as MusicWindow).score!;
    audio.currentTime = audio.duration - .35;
  });
  await expect.poll(async () => (await score(page)).time).toBeLessThan(3);
  await expect.poll(async () => (await score(page)).time).toBeGreaterThan(.25);
  expect((await score(page)).players).toBe(1);
  await button(page, "Gå ut i snøen").click();
  await button(page, "Tilbake til universet").press("Enter", { delay: 950 });
  await expect(page).toHaveURL(/\/univers$/);
  await expect.poll(async () => (await score(page)).paused).toBe(true);
});

test("musikken fortsetter gjennom skogen, tar pause for kassetten og kommer tilbake på stien", async ({ page }) => {
  test.setTimeout(65000);
  await prepare(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("minner/vinterkart");
  await wake(page);
  await page.keyboard.down("ArrowDown");
  await expect(page.locator(".winter__forest")).toBeVisible();
  const trail = await score(page);
  expect(trail.paused).toBe(false);
  const radio = page.getByRole("button", { name: /Kassettspiller.*Vintervann/ });
  await expect(radio).toBeEnabled({ timeout: 40000 });
  await page.keyboard.up("ArrowDown");
  expect((await score(page)).time).toBeGreaterThan(trail.time!);
  await radio.click();
  await expect.poll(async () => (await score(page)).paused).toBe(true);
  await radio.click();
  await expect.poll(async () => (await score(page)).paused).toBe(false);
  await radio.click();
  await expect.poll(async () => (await score(page)).paused).toBe(true);
  await page.keyboard.down("ArrowUp");
  await expect(page.locator(".winter__forest")).toHaveAttribute("data-view", "trail");
  await page.keyboard.up("ArrowUp");
  await expect.poll(() => score(page)).toMatchObject({ players: 1, paused: false });
});

test("hjelpemenyen spiller bare på trykk og gir musikken tilbake ved pause, slutt og lukking", async ({ page }) => {
  await mockPrivate(page);
  test.setTimeout(40000);
  await prepare(page);
  await page.goto("minner/vinterkart");
  await wake(page);
  await button(page, "Slik spiller du").click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading")).toHaveText("Try this");
  const message = dialog.getByRole("status");
  await expect(message).toBeHidden();
  const play = button(page, "Spill av opptaket");
  const clip = dialog.locator("audio");
  await expect(clip).toHaveJSProperty("paused", true);
  await play.click();
  await expect.poll(async () => (await score(page)).paused).toBe(true);
  await button(page, "Sett opptaket på pause").click();
  await expect(message).toBeHidden();
  await expect.poll(async () => (await score(page)).paused).toBe(false);
  await play.click();
  await expect(clip).toHaveJSProperty("ended", true, { timeout: 10000 });
  await expect(message).toBeVisible();
  await expect(message).toContainText("A test message");
  const note = message.getByText("All is well, the stars are here.");
  await expect(note).toBeHidden();
  const endedAt = Date.now();
  await expect(note).toBeVisible({ timeout: 9000 });
  expect(Date.now() - endedAt).toBeGreaterThan(6000);
  const ink = message.locator(".visit__handwriting svg");
  await expect(ink).toHaveCount(2);
  const lastStroke = ink.last().locator("path").last();
  await expect(lastStroke).toHaveCSS("opacity", "0");
  await expect(ink.first().locator("path").first()).toHaveCSS("opacity", "1");
  await expect(lastStroke).toHaveCSS("opacity", "1", { timeout: 6500 });
  await expect.poll(async () => (await score(page)).paused).toBe(false);
  await play.click();
  await expect.poll(async () => (await score(page)).paused).toBe(true);
  await button(page, "Lukk").click();
  await expect.poll(async () => (await score(page)).paused).toBe(false);
  await button(page, "Slik spiller du").click();
  await expect(play).toBeVisible();
  await expect(message).toBeHidden();
});

test("Ta med Freia spiller togopptaket på nytt etter avbrudd og gir musikken tilbake", async ({ page }) => {
  await mockPrivate(page);
  test.setTimeout(40000);
  await prepare(page);
  await page.goto("minner/vinterkart");
  await wake(page);
  await button(page, "Toget").click();
  await button(page, "Besøk perrongen").click();
  const voice = () => page.evaluate(() => {
    const clip = (window as MusicWindow).trainVoice;
    return clip && { time: clip.currentTime, paused: clip.paused, ended: clip.ended };
  });
  expect(await voice()).toBeUndefined();
  await button(page, "Ta med Freia").click();
  await expect.poll(async () => (await voice())?.time).toBeGreaterThan(.2);
  await expect.poll(async () => (await score(page)).paused).toBe(true);
  await page.keyboard.press("Escape");
  await expect.poll(async () => (await voice())?.paused).toBe(true);
  await expect.poll(async () => (await score(page)).paused).toBe(false);
  await button(page, "Besøk perrongen").click();
  await button(page, "Ta med Freia").click();
  await expect.poll(async () => (await voice())?.ended, { timeout: 12000 }).toBe(true);
  await expect.poll(async () => (await score(page)).paused).toBe(false);
  await expect(button(page, "Avslutt turen")).toBeVisible();
});

async function enterWorkshop(page: Page) {
  await prepare(page);
  await page.goto("minner/vinterkart");
  await wake(page);
  await button(page, "Huset").click();
  await button(page, "Gå inn i huset").click();
}

test("tallet 12 holder stjernene tent mens stemmen spiller og stopper ved avbrudd", async ({ page }) => {
  await mockPrivate(page);
  test.setTimeout(50000);
  await enterWorkshop(page);
  await button(page, "Teleskopet").click();
  const twelve = button(page, "Tallet 12");
  await page.locator("dialog.telescope canvas").focus();
  await page.keyboard.down("ArrowLeft");
  await expect(twelve).toBeVisible();
  await page.keyboard.up("ArrowLeft");
  const paused = async () => (await score(page)).paused;
  await twelve.click();
  const start = Date.now();
  await expect.poll(paused).toBe(false);
  await expect.poll(paused, { timeout: 15000 }).toBe(true);
  expect(Date.now() - start).toBeGreaterThan(6800);
  const voice = Date.now();
  await expect.poll(paused, { timeout: 9000 }).toBe(false);
  expect(Date.now() - voice).toBeGreaterThan(4300);
  await expect(twelve).toHaveAttribute("aria-pressed", "true");
  await expect(twelve).toHaveAttribute("aria-pressed", "false");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await twelve.click();
  await expect.poll(paused).toBe(true);
  await page.keyboard.press("Escape");
  await expect.poll(paused).toBe(false);
});

test("morgenhilsenen spilles bare når Freia hopper ned fra senga", async ({ page }) => {
  await mockPrivate(page);
  test.setTimeout(40000);
  await page.addInitScript(() => {
    const fetch = window.fetch;
    window.fetch = (...args) => {
      if (String(args[0]).startsWith("blob:")) performance.mark("voice");
      return fetch(...args);
    };
  });
  const requests = () => page.evaluate(() => performance.getEntriesByName("voice").length);
  await enterWorkshop(page);
  const paused = async () => (await score(page)).paused;
  const awake = button(page, "Klapp Freia");
  await button(page, "Anis glitterboks").click();
  await button(page, "Hopp ut av glitterboksen").click();
  await expect(awake).toBeVisible();
  await button(page, "Senga").click();
  const wakeFreia = button(page, "Vekk Freia");
  await expect(wakeFreia).toBeVisible();
  await page.waitForTimeout(2100);
  expect(await requests()).toBe(0);
  expect(await paused()).toBe(false);
  await wakeFreia.click();
  await expect(awake).toBeVisible();
  await expect.poll(paused).toBe(true);
  expect(await requests()).toBe(1);
  await expect.poll(paused, { timeout: 6000 }).toBe(false);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.keyboard.press("e");
  await expect(wakeFreia).toBeVisible();
  expect(await paused()).toBe(false);
  await page.keyboard.press("ArrowDown");
  await expect(awake).toBeVisible();
  await expect.poll(paused).toBe(true);
  await expect.poll(paused, { timeout: 6000 }).toBe(false);
  expect(await requests()).toBe(1);
});

test("melken tar over lyden først ved skålen og gir den tilbake etter opptaket eller ved avbrudd", async ({ page }) => {
  await mockPrivate(page);
  test.setTimeout(50000);
  await enterWorkshop(page);
  const bowl = button(page, "Melkeskålen");
  const drinking = page.locator(".workshop__scene[data-drinking]");
  await expect.poll(async () => (await score(page)).paused).toBe(false);
  await bowl.click();
  await expect(drinking).toHaveCount(0);
  expect((await score(page)).paused).toBe(false);
  await expect(drinking).toBeVisible();
  await expect.poll(async () => (await score(page)).paused).toBe(true);
  const start = Date.now();
  await expect(drinking).toHaveCount(0, { timeout: 25000 });
  expect(Date.now() - start).toBeGreaterThan(19000);
  await expect.poll(async () => (await score(page)).paused).toBe(false);
  await page.keyboard.press("e");
  await expect.poll(async () => (await score(page)).paused).toBe(true);
  await page.keyboard.down("ArrowUp");
  await expect(drinking).toHaveCount(0);
  await page.keyboard.up("ArrowUp");
  await expect.poll(async () => (await score(page)).paused).toBe(false);
});

test("melkeskålen forstyrrer ikke plata om Freia snur, og plata fortsetter når hun går", async ({ page }) => {
  await mockPrivate(page);
  await enterWorkshop(page);
  const bowl = button(page, "Melkeskålen");
  const vinyl = () => page.evaluate(() => {
    const record = (window as MusicWindow).record!;
    return { time: record.currentTime, paused: record.paused };
  });
  await button(page, "Adis platespiller").click();
  await expect.poll(async () => (await vinyl()).time).toBeGreaterThan(.1);
  await bowl.click();
  await page.keyboard.press("Escape");
  await expect.poll(async () => (await vinyl()).time).toBeGreaterThan(2);
  expect((await vinyl()).paused).toBe(false);
  await bowl.click();
  await expect.poll(async () => (await vinyl()).paused).toBe(true);
  const position = (await vinyl()).time;
  await button(page, "Anis glitterboks").click();
  await expect.poll(async () => (await vinyl()).time).toBeGreaterThan(position);
  expect((await score(page)).paused).toBe(true);
});

test("festivalen i Olomouc tar over musikken og gir den tilbake ved slutt og avbrudd", async ({ page }) => {
  test.setTimeout(50000);
  await enterWorkshop(page);
  await button(page, "Teleskopet").click();
  const concert = button(page, "Olomouc (o)žije");
  const audio = page.locator("dialog.telescope audio");
  await expect(concert).toBeVisible();
  await expect(audio).toHaveJSProperty("readyState", 0);
  await expect.poll(async () => (await score(page)).paused).toBe(false);
  await concert.click();
  await expect(concert).toHaveAttribute("aria-pressed", "true");
  await expect.poll(async () => (await score(page)).paused).toBe(true);
  const position = (await score(page)).time!;
  await expect(audio).toHaveJSProperty("muted", false);
  await expect.poll(() => audio.evaluate((a: HTMLAudioElement) => a.currentTime)).toBeGreaterThan(.1);
  expect(await audio.evaluate((a: HTMLAudioElement) => a.duration)).toBeCloseTo(24.2, 1);
  await expect(audio).toHaveJSProperty("ended", true, { timeout: 29000 });
  await expect(concert).toHaveAttribute("aria-pressed", "false");
  await expect.poll(async () => (await score(page)).time).toBeGreaterThan(position);
  await concert.click();
  await expect(audio).toHaveJSProperty("paused", false);
  expect(await audio.evaluate((a: HTMLAudioElement) => a.currentTime)).toBeLessThan(2);
  await page.keyboard.press("Home");
  await expect(audio).toHaveJSProperty("paused", true);
  await expect.poll(() => score(page)).toMatchObject({ players: 1, paused: false });
});

test("festivalen setter bare en aktiv plate på pause og fortsetter den fra samme sted", async ({ page }) => {
  await enterWorkshop(page);
  await button(page, "Adis platespiller").click();
  await button(page, "Teleskopet").click();
  const concert = button(page, "Olomouc (o)žije");
  const audio = page.locator("dialog.telescope audio");
  const vinyl = () => page.evaluate(() => {
    const record = (window as MusicWindow).record!;
    return { time: record.currentTime, paused: record.paused };
  });
  await expect.poll(async () => (await vinyl()).time).toBeGreaterThan(.2);
  await concert.click();
  await expect.poll(async () => (await vinyl()).paused).toBe(true);
  const position = (await vinyl()).time;
  await expect.poll(() => audio.evaluate((a: HTMLAudioElement) => a.currentTime)).toBeGreaterThan(.35);
  expect((await vinyl()).time).toBeCloseTo(position, 1);
  expect((await score(page)).paused).toBe(true);
  await page.keyboard.press("Escape");
  await expect(audio).toHaveCount(0);
  await expect.poll(async () => (await vinyl()).time).toBeGreaterThan(position);
  expect((await score(page)).paused).toBe(true);
});

test("festivalen kan spilles igjen etter feil med lydfilen", async ({ page }) => {
  await enterWorkshop(page);
  await page.route("**/olomouc.m4a", route => route.abort(), { times: 1 });
  await button(page, "Teleskopet").click();
  const concert = button(page, "Olomouc (o)žije");
  const audio = page.locator("dialog.telescope audio");
  await concert.click();
  await expect.poll(() => audio.evaluate((a: HTMLAudioElement) => !!a.error)).toBe(true);
  await expect.poll(async () => (await score(page)).paused).toBe(false);
  await expect(concert).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("ArrowUp");
  await expect(concert).toHaveAttribute("aria-pressed", "false");
  await concert.click();
  await expect.poll(() => audio.evaluate((a: HTMLAudioElement) => a.currentTime)).toBeGreaterThan(.1);
  await expect.poll(async () => (await score(page)).paused).toBe(true);
  await concert.click();
  await expect.poll(async () => (await score(page)).paused).toBe(false);
});

test("musikkpausen gjelder både avreise og Minner", async ({ page }) => {
  await prepare(page, true);
  await page.goto("univers");
  await button(page, "Aktiver inngangen til Minner").click();
  await page.getByText("Reis til planeten").click();
  await button(page, "Hopp over reisen").click();
  await wake(page);
  expect((await score(page)).players).toBe(0);
});

test("En siste dans følger opptrekket og lar siste tone klinge ut før brevet lukkes", async ({ page }) => {
  test.setTimeout(40000);
  await prepare(page);
  await page.goto("minner/vinterkart");
  await wake(page);
  await button(page, "Spilledåsen").click();
  await button(page, "Åpne spilledåsen").click();
  const key = button(page, "Trekk opp spilledåsen");
  const letter = page.locator(".letter__reason");
  const waltz = page.waitForResponse("**/en-siste-dans.m4a");
  for (let i = 0; i < 3; i++) await key.press("Enter");
  expect((await waltz).ok()).toBe(true);
  await expect(letter).toHaveCount(0);
  await key.press("Enter");
  await expect(page.locator(".box-scene")).toHaveAttribute("data-playing", "true");
  const start = Date.now();
  await expect(letter).toBeVisible();
  await expect(page.locator(".box-scene .clockmaker__offer")).toHaveCSS("animation-duration", "6.024s");
  await expect(key.locator(".winding-key__charge")).toHaveCSS("animation-duration", "14.28s");
  await expect.poll(async () => (await score(page)).paused).toBe(true);
  await expect(key).toBeEnabled({ timeout: 18000 });
  expect(Date.now() - start).toBeGreaterThan(13000);
  await expect(letter).toHaveCount(0);
  await expect.poll(async () => (await score(page)).paused).toBe(false);
});

test("En siste dans kan trekkes opp igjen etter nettfeil uten å miste brevet", async ({ page }) => {
  await prepare(page);
  await page.route("**/en-siste-dans.m4a", route => route.abort(), { times: 1 });
  await page.goto("minner/vinterkart");
  await wake(page);
  await button(page, "Spilledåsen").click();
  await button(page, "Åpne spilledåsen").click();
  const key = button(page, "Trekk opp spilledåsen");
  for (let i = 0; i < 4; i++) await key.press("Enter");
  await expect(page.locator(".box-error")).toBeVisible();
  await expect(page.locator(".letter__reason")).toBeVisible();
  expect((await score(page)).paused).toBe(false);
  for (let i = 0; i < 4; i++) await key.press("Enter");
  await expect.poll(async () => (await score(page)).paused).toBe(true);
  await expect(page.locator(".box-error")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect.poll(async () => (await score(page)).paused).toBe(false);
});

test("spilledåsen får spille alene til melodien stoppes", async ({ page }) => {
  await prepare(page);
  await page.goto("minner/vinterkart");
  await wake(page);
  await button(page, "Spilledåsen").click();
  await button(page, "Åpne spilledåsen").click();
  expect((await score(page)).paused).toBe(false);
  const key = button(page, "Trekk opp spilledåsen");
  for (let i = 0; i < 4; i++) await key.press("Enter");
  await expect.poll(async () => (await score(page)).paused).toBe(true);
  await button(page, "Stopp melodien").click();
  await expect.poll(async () => (await score(page)).paused).toBe(false);
});

test("en manglende lydfil hindrer ikke reisen eller oppvåkningen", async ({ page }) => {
  await prepare(page);
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.route("**/polar-express.mp3", route => route.abort());
  await page.goto("univers");
  await button(page, "Aktiver inngangen til Minner").click();
  await page.getByText("Reis til planeten").click();
  await button(page, "Hopp over reisen").click();
  await wake(page);
  expect(await page.evaluate(() => !!(window as MusicWindow).score?.error)).toBe(true);
  expect(errors).toEqual([]);
});
