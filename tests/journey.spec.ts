import { expect, test, type Page } from "@playwright/test";
import { siteConfig } from "../src/app/siteConfig";
import { escapeRiddles } from "../src/flows/escape-room/escapeRoom";

async function unlock(page: Page, path: string) {
  await page.goto(path);
  await page.getByLabel("Kodeord").fill(siteConfig.accessCode);
  await page.getByRole("button", { name: "Åpne universet" }).click();
}

const adiGate = "Aktiver inngangen til Adi Expedition 33";

test.beforeEach(async ({ page }) => {
  // Let Chrome load each voice recording and fire its real ended event.
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (/\/(nevron[12]|ValentineDistractVoice)\.mp3$/.test(this.src)) {
        this.addEventListener("playing", () => {
          this.currentTime = Math.max(0, this.duration - 0.5);
        }, { once: true });
      }
      return play.call(this);
    };
  });
});

test("kodeord, universnøkkel og alle fem gåtene på mobil", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("univers");
  await page.getByLabel("Kodeord").fill("feil");
  await page.getByRole("button", { name: "Åpne universet" }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  await unlock(page, "univers");

  await page.getByRole("button", { name: adiGate }).press("Enter");
  await page.getByText("Start Black Hole-quizen").click();
  await expect(page).toHaveURL(/\/2026V\/black-hole$/);
  const input = page.getByPlaceholder("Skriv svaret her");
  await input.fill("feil");
  await input.press("Enter");
  await expect(page.getByText(/Feil svar/)).toBeVisible();
  for (const riddle of escapeRiddles) {
    await expect(page.getByRole("heading", { name: riddle.question })).toBeVisible();
    await input.fill(` ${riddle.answers[0].toLowerCase()} `);
    await input.press("Enter");
  }
  await page.getByText("Forlat black hole").click();
  await page.getByRole("button", { name: adiGate }).press("Enter");
  await page.getByText("Legg ned nøkkel").click();
  await page.getByText("Vis nøkkel").click();
  await expect(page.getByLabel("Universal access ticket")).toContainText("Adi Expedition 33");
  await page.getByText("Reis til planeten").click();
  await expect(page).toHaveTitle(/Gestral Briefing/);
  await page.getByRole("button", { name: "Tilbake til universet" }).click();
  await expect(page).toHaveURL(/\/2026V\/univers$/);
});

test("direktelenker krever billett, steiner og finale", async ({ page }) => {
  await unlock(page, "hovedside/camp");
  await expect(page.getByText("Inngang Låst")).toBeVisible();
  await page.getByText("Til portalen").click();
  await page.getByText("Gaa til black hole").click();
  await page.getByText("Skip escape (dev)").click();
  await expect(page).toHaveURL(/\/univers$/);
  await page.goto("hovedside/valentines-hilsen");
  await expect(page.getByText("Sekvens Låst")).toBeVisible();
  await page.getByText("Til Francois Throne").click();
  await expect(page.getByText("Tre steiner kreves")).toBeVisible();
  await page.getByText("Til portal-kartet").click();
  await expect(page).toHaveTitle(/Gestral Briefing/);
  await page.goBack();
  await expect(page.getByText("Tre steiner kreves")).toBeVisible();
  await page.goForward();
  await expect(page).toHaveTitle(/Gestral Briefing/);
});

test("Minner bruker universnøkkelen og kan besøkes før Adi", async ({ page }) => {
  await unlock(page, "minner");
  await expect(page.getByText("Du ma fullfore escape room forst")).toBeVisible();
  await page.getByText("Gaa til black hole").click();
  await page.getByText("Skip escape (dev)").click();

  await page.getByRole("button", { name: adiGate }).press("Enter");
  const minnerGate = page.getByRole("button", { name: "Aktiver inngangen til Minner" });
  await minnerGate.press("Enter");
  await expect(page.getByLabel("Universal access ticket")).toContainText("Minner");
  await page.getByText("Reis til planeten").click();
  await expect(page).toHaveURL(/\/2026V\/minner$/);
  await expect(page).toHaveTitle("Minner");
  await page.reload();
  await expect(page.getByRole("heading", { name: "Minner" })).toBeVisible();
  await page.getByRole("img", { name: /En katt/ }).evaluate((img: HTMLImageElement) => img.decode());
  await page.goto("katteplaneten");
  await expect(page).toHaveTitle("Minner");
  await page.getByRole("button", { name: "Tilbake til universet" }).click();
  await expect(page).toHaveURL(/\/univers$/);
  await expect(minnerGate).toBeVisible();
  await expect(page.getByRole("button", { name: adiGate })).toBeVisible();
});

test("Adi fra Gestral til blomsterbrev, med lagret fremdrift og omspill", async ({ page }) => {
  await unlock(page, "black-hole");
  await page.getByText("Skip escape (dev)").click();
  await page.getByRole("button", { name: adiGate }).press("Enter");
  await page.getByText("Reis til planeten").click();
  await page.getByText("Ta imot Gestral Stone").click();
  await page.getByText("Neste sang").click();
  await expect(page.getByText("Spor 2/2")).toBeVisible();
  await page.getByText("Francois Throne", { exact: true }).click();
  await expect(page.getByText("Last til tre steiner")).toBeDisabled();

  await page.getByText("Camp Outskirts").click();
  await page.getByText("Start Camp-oppdraget").click();
  const image = page.getByAltText("Esquie i Camp");
  await image.click();
  await expect(page.getByText(/Ikke helt riktig/)).toBeVisible();
  const point = await image.evaluate(el => ({ x: el.clientWidth * 0.365, y: el.clientHeight * 0.69 }));
  await image.click({ position: point });
  await page.getByText("Ta steinen til portalen").click();
  await expect(page).toHaveURL(/\/hovedside$/);
  await page.reload();
  await expect(page.getByText("Fullfort", { exact: true })).toHaveCount(1);

  await page.getByText("Lumiere Arkiv").click();
  await page.getByText("Start Badunkadunk Vault").click();
  const nevron = page.getByAltText("Nevron i Badunkadunk Vault");
  await nevron.click();
  await page.getByText("Drepe Nevron").click();
  await expect(page.getByText(/Nei, du kan ikke/)).toBeVisible();
  await nevron.click();
  await page.getByText("Snakke med Nevron").click();
  await expect(page.getByText("Samtaler: 1")).toBeVisible();
  await page.getByRole("button", { name: /^Ani:/ }).click();
  await page.getByText("Spill siste replikk igjen").click();
  await expect(page.getByText("Replay siste replikk: 1")).toBeVisible();
  await page.getByText("Tilbake til portal-kartet").click();

  await page.getByText("Francois Throne", { exact: true }).click();
  await page.getByText("Mot Francois").click();
  await page.getByText("Overlever de tre steinene").click();
  await page.getByText("Magic photo").click();
  await page.getByText("Calm magic").click();
  await page.getByText("Apne blomsterbrevet").click();
  await expect(page.getByText("Kortet er apnet")).toBeDisabled();
  await page.getByText("Tilbake til portal-kartet").click();
  await page.getByText("Francois Throne", { exact: true }).click();
  await page.getByText("Se sluttoppropet igjen").click();
  await expect(page).toHaveURL(/\/hovedside\/francois-throne$/);
});

test("tilbakeknappen avbryter finalen uten å miste lagrede steiner", async ({ page }) => {
  await page.clock.install();
  await page.goto("./");
  await page.evaluate(() => {
    sessionStorage.setItem("ani_site_access", "granted");
    sessionStorage.setItem("ani_escape_ticket_granted", "granted");
    sessionStorage.setItem("ani_gestral_stone_granted", "granted");
    sessionStorage.setItem("ani_camp_mission_completed", "completed");
    sessionStorage.setItem("ani_vault_mission_completed", "completed");
  });
  await page.goto("hovedside");
  await page.getByText("Francois Throne", { exact: true }).click();
  await page.getByText("Mot Francois").click();
  await page.getByText("Overlever de tre steinene").click();
  await page.goBack();
  await page.clock.fastForward(1500);
  await expect(page).toHaveURL(/\/hovedside$/);
  await expect(page.getByText("Fullfort", { exact: true })).toHaveCount(2);
});

test("snarveien gir nøkkel og beholder stjerneintroen", async ({ page }) => {
  await unlock(page, "./");
  await page.getByText("Hopp over til universet").click();
  await expect(page).toHaveTitle(siteConfig.pageTitle);
  await page.goto("univers");
  await page.getByRole("button", { name: adiGate }).press("Enter");
  await expect(page.getByText("Reis til planeten")).toBeVisible();
});

test("Valentine-spørsmålet, stemme, stjerneintro og musikk", async ({ page }) => {
  test.setTimeout(150_000);
  await unlock(page, "./");
  await page.getByRole("button", { name: "No", exact: true }).click();
  await expect(page.getByText("Hmm... prov en gang til.")).toBeVisible();
  await page.getByRole("button", { name: "Yes", exact: true }).click();
  await expect(page.getByText(/Stemmen er ferdig/)).toBeVisible();
  await page.getByText("Spill stemmen igjen").click();
  await page.getByText("Start ekte Valentine experience").click();
  await expect(page).toHaveTitle(siteConfig.pageTitle);

  const pause = page.getByRole("button", { name: "Pause music" });
  await pause.click();
  await page.getByRole("button", { name: "Play music" }).click();
  await expect(pause).toBeVisible();
  // The actual intro spans 3250 animation frames.
  await page.getByText("Fortsett til universet").click();
  await page.getByRole("button", { name: adiGate }).press("Enter");
  await expect(page.getByText("Start Black Hole-quizen")).toBeVisible();
});
