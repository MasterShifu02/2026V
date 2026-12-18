import { expect, test, type Page } from "@playwright/test";
import { siteConfig } from "../src/app/siteConfig";
import { newSave, type GameSave } from "../src/shared/storage/schema";
import { readSave } from "./save";

const storageKey = "ani_2026_universe";
const openSettings = (page: Page) => page.getByRole("button", { name: "Innstillinger", exact: true }).click();
const yes = (page: Page) => page.getByRole("button", { name: "Yes", exact: true });

async function unlock(page: Page, path = "./") {
  await page.goto(path);
  await page.getByLabel("Kodeord").fill(siteConfig.accessCode);
  await page.getByRole("button", { name: "Åpne universet" }).click();
}

function completed() {
  const save = newSave();
  save.universe = { prelude: true, ticket: true, entered: true };
  save.expedition = { gestral: true, camp: true, vault: true, finale: true };
  save.minner = {
    stations: ["demo-fjord"],
    engraving: "Bergen",
    gift: true,
    shadowSeen: true,
    fawnSeen: true,
    hearthLit: true,
    carrot: "carried",
    rabbitFed: true,
    snowman: 4,
    drawerUnlocked: true,
    globeAwake: true,
    power: true,
    key: true,
    jacketClue: true,
    unlocked: true,
    story: true,
    decorated: true,
    reasons: ["Hilsen"],
    warp: "night-wide",
    puzzle: Array.from({ length: 12 }, (_, i) => i)
  };
  save.lastVisit = Date.now() - 3 * 86400000;
  save.settings.paused = true;
  return save;
}

async function seed(page: Page, save: GameSave) {
  await page.goto("./");
  await expect(page.getByLabel("Kodeord")).toBeVisible();
  await page.evaluate(
    ({ key, data }) => {
      localStorage.setItem(key, JSON.stringify(data));
      localStorage.setItem("unrelated", "keep");
    },
    { key: storageKey, data: save }
  );
}

test("en lagring fra før postkortene beholder strømmen og kan prøve tidslinjen", async ({ page }) => {
  const previous = completed();
  Reflect.deleteProperty(previous.minner, "jacketClue");
  Reflect.deleteProperty(previous.minner, "stations");
  Reflect.deleteProperty(previous.minner, "engraving");
  Reflect.deleteProperty(previous.minner, "shadowSeen");
  Reflect.deleteProperty(previous.minner, "fawnSeen");
  Reflect.deleteProperty(previous.minner, "hearthLit");
  Reflect.deleteProperty(previous.minner, "carrot");
  Reflect.deleteProperty(previous.minner, "rabbitFed");
  Reflect.deleteProperty(previous.minner, "snowman");
  Reflect.deleteProperty(previous.minner, "drawerUnlocked");
  Reflect.deleteProperty(previous.minner, "globeAwake");
  await seed(page, previous);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await unlock(page, "minner/vinterkart");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await button("Vekk Freia").click();
  await button("Vekk Freia").click();
  await button("Toget").click();
  await button("Besøk perrongen").click();
  await expect(button("Ta med Freia")).toBeVisible();
  await button("Åpne reiseminnene").click();
  await expect(button("Stopp 1")).toBeVisible();
  expect((await readSave(page)).minner).toMatchObject({
    snowman: 0, drawerUnlocked: false, globeAwake: false,
    stations: [], engraving: "", carrot: "bag", rabbitFed: false, jacketClue: false, shadowSeen: false, fawnSeen: false, hearthLit: false, power: true, key: true
  });
});

test("gammel lagring overlever lukket fane og ny kodeordskontroll", async ({ page, context }) => {
  await page.goto("./");
  await page.getByLabel("Kodeord").waitFor();
  await page.evaluate(() => {
    localStorage.setItem("ani_minner_freia_gift", "opened");
    localStorage.setItem("ani_minner_power", "restored");
    localStorage.setItem("ani_music_paused", "true");
    sessionStorage.setItem("ani_minner_music_box_key", "granted");
    sessionStorage.setItem("ani_gestral_stone_granted", "granted");
    sessionStorage.setItem("ani_minner_puzzle_v1", "1,0,2,3,4,5,6,7,8,9,10,11");
  });
  await unlock(page);
  await expect(page).toHaveURL(/\/univers$/);
  await expect.poll(async () => (await readSave(page)).lastVisit).toBeGreaterThan(0);
  expect(await page.evaluate(() => localStorage.getItem("ani_minner_power"))).toBeNull();
  await page.close();

  const next = await context.newPage();
  await unlock(next);
  await expect(next).toHaveURL(/\/univers$/);
  await expect(next.getByText("Play music")).toBeVisible();
  const saved = await readSave(next);
  expect(saved.expedition.gestral).toBe(true);
  expect(saved.universe.ticket).toBe(true);
  expect(saved.minner).toMatchObject({
    gift: true,
    power: true,
    key: true,
    puzzle: [1, 0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
  });
  await next.goto("minner/vinterkart");
  await expect(next.getByRole("button", { name: "Vekk Freia" })).toBeVisible();
  await expect(next.locator(".winter")).toHaveAttribute("data-phase", "powered");
});

test("gjenbesøk etter flere dager viser én velkomst, Minner kan nullstilles i to åpne faner", async ({
  page,
  context
}) => {
  const before = completed();
  await seed(page, before);
  await unlock(page);
  const greeting = page.getByText("Welcome back, Ani. The stars missed you.");
  await expect(greeting).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "The Universe" })).toBeVisible();
  await expect(greeting).toHaveCount(0);

  const other = await context.newPage();
  await unlock(other, "minner/vinterkart");
  await expect(other.getByRole("button", { name: "Vekk Freia" })).toBeVisible();
  await openSettings(page);
  const restart = page.getByText("Start Minner på nytt", { exact: true });
  await restart.click();
  await page.keyboard.press("Escape");
  await expect(restart).toBeVisible();
  expect((await readSave(page)).minner).toEqual(before.minner);
  await restart.click();
  await page.getByRole("button", { name: "Start på nytt", exact: true }).click();
  await expect(other).toHaveURL(/\/univers$/);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const after = await readSave(other);
  expect(after.minner).toEqual(newSave().minner);
  expect(after.expedition).toEqual(before.expedition);
  expect(after.universe).toEqual(before.universe);
  expect(after.settings).toEqual(before.settings);
  await other.goto("minner/vinterkart");
  await expect(other.getByRole("button", { name: "Åpne gaven til Ani" })).toBeVisible();
  await expect(other.locator(".winter")).toHaveAttribute("data-phase", "dormant");
});

test("hel nullstilling krever et langt trykk og fjerner også den gamle sikkerhetskopien", async ({ page }) => {
  await seed(page, completed());
  await unlock(page);
  await openSettings(page);
  await page.getByText("Start hele spillet på nytt", { exact: true }).click();
  const hold = page.getByRole("button", { name: "Hold i 2 sekunder" });
  await hold.click();
  await hold.hover();
  await page.mouse.down();
  await page.mouse.move(10, 10);
  await page.mouse.up();
  await expect(page.locator(".preferences__hold")).toHaveAttribute("data-holding", "false");
  expect((await readSave(page)).generation).toBe(0);
  await hold.hover();
  await page.mouse.down();
  await expect(yes(page)).toBeVisible();
  await page.mouse.up();
  const fresh = newSave();
  fresh.settings.paused = true;
  fresh.generation = 1;
  expect(await readSave(page)).toEqual(fresh);
  expect(await page.evaluate((key) => JSON.parse(localStorage.getItem(key + "_backup")!), storageKey)).toEqual(
    fresh
  );
  expect(await page.evaluate(() => localStorage.getItem("unrelated"))).toBe("keep");
  await page.reload();
  await expect(yes(page)).toBeVisible();
});

test("sikkerhetskopien reparerer ødelagt lagring, en nyere versjon forblir urørt", async ({ page }) => {
  await seed(page, completed());
  await page.evaluate((key) => {
    localStorage.setItem(key + "_backup", localStorage.getItem(key)!);
    localStorage.setItem(key, "{");
  }, storageKey);
  await unlock(page);
  await expect(page).toHaveURL(/\/univers$/);
  expect((await readSave(page)).minner.power).toBe(true);
  await page.evaluate((key) => localStorage.setItem(key, '{"version":2}'), storageKey);
  await page.reload();
  await expect(page.getByRole("alert")).toContainText("Kan ikke lese lagringen");
  expect(await page.evaluate((key) => localStorage.getItem(key), storageKey)).toBe('{"version":2}');
});

test("feil ved skriving varsles og kan prøves igjen uten tap", async ({ page }) => {
  await seed(page, completed());
  await unlock(page);
  await openSettings(page);
  await expect(page.getByText("Lagret i denne nettleseren")).toBeVisible();
  await page.evaluate((key) => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (item, value) {
      if (item === key) {
        Storage.prototype.setItem = write;
        throw new DOMException("Full", "QuotaExceededError");
      }
      write.call(this, item, value);
    };
  }, storageKey);
  await page.getByRole("switch", { name: "Musikk" }).click();
  await expect(page.getByText("Kun midlertidig lagring")).toBeVisible();
  await page.getByRole("button", { name: "Lukk innstillinger" }).click();
  await expect(page.getByRole("alert")).toContainText("Siste endringer er ikke lagret");
  expect((await readSave(page)).settings.paused).toBe(true);
  await page.getByRole("button", { name: "Prøv igjen" }).click();
  await expect(page.getByRole("alert")).toHaveCount(0);
  expect((await readSave(page)).settings.paused).toBe(false);
  expect((await readSave(page)).minner.power).toBe(true);
});

test("en gammel fane kan ikke skrive tilbake slettet fremdrift etter nullstilling med tastatur", async ({
  page,
  context
}) => {
  await seed(page, completed());
  await unlock(page);
  const other = await context.newPage();
  // Simulate a suspended tab that has not received the storage event yet.
  await other.addInitScript(() => window.addEventListener("storage", (event) => event.stopImmediatePropagation()));
  await unlock(other, "minner/vinterkart");
  await expect(other.getByRole("button", { name: "Vekk Freia" })).toBeVisible();
  await openSettings(page);
  await page.getByText("Start hele spillet på nytt", { exact: true }).click();
  await expect(page.getByRole("button", { name: "Avbryt" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Start på nytt", exact: true })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(yes(page)).toBeVisible();
  await other.getByRole("button", { name: "Tilbake til universet" }).press("Enter", { delay: 950 });
  await expect(yes(other)).toBeVisible();
  expect((await readSave(page)).minner).toEqual(newSave().minner);
  expect((await readSave(page)).universe.ticket).toBe(false);
});

test("når nettleseren blokkerer lagring kan man fortsatt spille med varsel", async ({ page }) => {
  await page.addInitScript(() => {
    for (const name of ["localStorage", "sessionStorage"]) {
      Object.defineProperty(window, name, {
        get() {
          throw new DOMException("Blocked", "SecurityError");
        }
      });
    }
  });
  await unlock(page, "black-hole");
  await expect(page.getByRole("alert")).toContainText("Kan ikke lese lagringen");
  await page.getByText("Skip escape (dev)").click();
  await page.getByRole("button", { name: "Aktiver inngangen til Minner" }).click();
  await expect(page.getByLabel("Universal access ticket")).toContainText("Minner");
  await openSettings(page);
  await expect(page.getByText("Start hele spillet på nytt")).toBeDisabled();
});

test("når bare sikkerhetskopien feiler kan den lages på nytt på mobil", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await seed(page, completed());
  await page.addInitScript((key) => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (item, value) {
      if (item === key + "_backup") return;
      write.call(this, item, value);
    };
  }, storageKey);
  await unlock(page);
  await expect(page.getByRole("alert")).toContainText("sikkerhetskopien mangler");
  expect((await readSave(page)).minner.power).toBe(true);
  await openSettings(page);
  await expect(page.getByText("Lagret uten sikkerhetskopi")).toBeInViewport();
  await page.getByText("Start Minner på nytt", { exact: true }).click();
  await expect(page.getByText("Dette kan ikke angres.")).toBeInViewport();
  await page.getByText("Avbryt").click();
  await page.getByRole("button", { name: "Lukk innstillinger" }).click();
  const next = await page.context().newPage();
  await unlock(next);
  await expect(next).toHaveURL(/\/univers$/);
  await expect
    .poll(() =>
      next.evaluate((key) => localStorage.getItem(key) === localStorage.getItem(key + "_backup"), storageKey)
    )
    .toBe(true);
  await page.getByRole("button", { name: "Prøv igjen" }).click();
  await expect(page.getByRole("alert")).toHaveCount(0);
});

test("avvist nullstilling beholder både lagring og sikkerhetskopi", async ({ page }) => {
  await seed(page, completed());
  await unlock(page);
  await openSettings(page);
  await expect(page.getByText("Lagret i denne nettleseren")).toBeVisible();
  const original = await readSave(page);
  await page.evaluate((key) => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (item, value) {
      if (item === key) throw new DOMException("Full", "QuotaExceededError");
      write.call(this, item, value);
    };
  }, storageKey);
  await page.getByText("Start Minner på nytt", { exact: true }).click();
  await page.getByRole("button", { name: "Start på nytt", exact: true }).click();
  await expect(page.getByRole("dialog")).toContainText("Kunne ikke bekrefte nullstillingen");
  expect(await readSave(page)).toEqual(original);
  expect(await page.evaluate((key) => JSON.parse(localStorage.getItem(key + "_backup")!), storageKey)).toEqual(
    original
  );
});
