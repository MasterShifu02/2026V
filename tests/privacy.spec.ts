import { expect, test } from "@playwright/test";
import { newSave } from "../src/shared/storage/schema";
import { mockPrivate } from "./profile";

test("gjesten velger navn uten å hente privat innhold, og kan bytte dem senere", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const requests: string[] = [];
  page.on("request", r => {
    if (/supabase\.co|postcards\/.*\.webp|\/(milk|freia-train|help-menu|good-morning|twelve)\.m4a/.test(r.url()))
      requests.push(r.url());
  });
  await page.goto("univers");
  await page.getByRole("button", {name: "Åpne private minner"}).click();
  await page.getByRole("button", {name: "Endre navn i gjestespillet"}).click();
  await page.getByLabel("Ditt navn").fill("Elias");
  await page.getByLabel("Den du lager reisen til").fill("Ellie");
  await page.getByLabel("Kattens navn").fill("Nox");
  await page.getByRole("button", { name: "Åpne universet" }).click();
  await expect(page.getByRole("button", { name: /Elias Expedition/ })).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Åpne private minner" }).click();
  await expect(page.getByLabel("Passord")).toBeVisible();
  await page.getByRole("button", {name: "Endre navn i gjestespillet"}).click();
  await expect(page.getByLabel("Ditt navn")).toHaveValue("");
  expect(requests).toEqual([]);
});

test("kun bekreftet privat økt laster 16 filer, og utlogging fjerner tilgangen", async ({ page }) => {
  await mockPrivate(page, false);
  const files: string[] = [];
  page.on("request", req => { if (req.url().includes("/storage/v1/object/")) files.push(req.url()); });
  await page.goto("univers");
  await page.getByRole("button", { name: "Åpne private minner" }).click();
  await page.getByLabel("E-post").fill("fixture@example.org");
  await page.getByLabel("Passord").fill("test-only");
  expect(files).toHaveLength(0);
  await page.getByRole("button", { name: "Åpne minnene" }).click();
  const star = page.getByRole("button", {name: "Private minner", exact: true});
  await expect(star).toHaveAttribute("data-lit", "true");
  expect(new Set(files).size).toBe(16);
  await star.click();
  const logout = page.waitForResponse(response =>
    response.url().includes("/auth/v1/logout?scope=local") && response.request().method() === "POST");
  await page.getByRole("button", { name: "Logg ut" }).click();
  expect((await logout).ok()).toBe(true);
  await expect(page.getByRole("heading", { name: "Universet" })).toBeVisible();
  await expect(page.locator(".memory-star")).toHaveAttribute("data-lit", "false");
  const stored = await page.evaluate(() => JSON.stringify(localStorage));
  expect(stored).not.toContain("minner_auth");
  expect(stored).not.toContain("A private test letter");
  expect(stored).not.toContain("test-only");
  expect(files).toHaveLength(16);
});

test("en lagret økt alene gir ingen private filer når databasen avviser den", async ({page}) => {
  await mockPrivate(page);
  await page.route("**/rest/v1/minner_content**", route => route.fulfill({ status: 403, json: {} }));
  let downloads = 0;
  page.on("request", req => { if (req.url().includes("/storage/v1/")) downloads++; });
  await page.goto("./");
  await expect(page.getByRole("dialog")).toContainText("Kunne ikke hente minnene");
  expect(downloads).toBe(0);
});

test("gammel tekst fjernes fra begge lagringer uten å miste fremdrift", async ({page}) => {
  const save = newSave();
  save.minner.reasons = ["old private letter"];
  save.minner.power = true;
  await page.addInitScript(data => {
    localStorage.setItem("ani_2026_universe", JSON.stringify(data));
    localStorage.setItem("ani_2026_universe_backup", JSON.stringify(data));
    sessionStorage.setItem("ani_minner_reasons", "old private letter");
  }, save);
  await page.goto("./");
  await expect(page.locator(".continue-button")).toBeVisible();
  const stored = await page.evaluate(() => JSON.stringify([localStorage,sessionStorage]));
  expect(stored).not.toContain("old private letter");
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("ani_2026_universe")!).minner.power)).toBe(true);
});

test("ny gjest går fra stjerner til planetene automatisk uten private forespørsler", async ({page}) => {
  const requests: string[] = [];
  page.on("request", r => requests.push(r.url()));
  await page.setViewportSize({width:390,height:844});
  await page.goto("./");
  await expect(page.locator(".continue-button")).toBeVisible();
  await expect(page.locator("form:visible, .ticket-planet")).toHaveCount(0);
  await expect(page).toHaveURL(/\/univers$/, {timeout: 11000});
  await expect(page.locator(".ticket-planet")).toHaveCount(2);
  await expect(page.getByRole("heading", { name: "Universet" })).toBeVisible();
  await expect.poll(() => requests.some(url => url.endsWith("/sky/universe.m4a"))).toBe(true);
  expect(requests.some(url => url.endsWith("/sky/intro.m4a"))).toBe(true);
  expect(requests.some(url => /supabase\.co|ValentineDistractVoice|StartTheme|UniverseTheme/.test(url))).toBe(false);
  await page.reload();
  await expect(page.locator(".ticket-planet")).toHaveCount(2);
  await page.locator(".memory-star").click();
  await page.getByText("Se stjernehimmelen igjen").click();
  await expect(page.locator(".continue-button")).toBeVisible();
});

test("privat stjernehimmel bruker private låter og kan hoppes over", async ({page}) => {
  await mockPrivate(page);
  const tracks: string[] = [];
  page.on("request", r => { if (r.url().includes("/sky/")) tracks.push(r.url()); });
  await page.goto("./");
  await page.locator(".continue-button").click();
  await expect(page.getByRole("heading", {name:"Testsky"})).toBeVisible();
  expect(tracks.map(url => url.split("/").pop()).sort()).toEqual(["intro.mp3","universe.mp3"]);
});
