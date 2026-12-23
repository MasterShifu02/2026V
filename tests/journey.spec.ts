import { chooseNames } from "./profile";
import { readSave } from "./save";
import { expect, test, type Page } from "@playwright/test";

async function unlock(page: Page, path: string) {
  await page.goto(path+"#names");
  await chooseNames(page);
}

const adiGate = "Aktiver inngangen til Adi Expedition 33";

test.beforeEach(async ({ page }) => {
  // Let Chrome load each voice recording and fire its real ended event.
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (/\/nevron[12]\.mp3$/.test(this.src)) {
        this.addEventListener("playing", () => {
          this.currentTime = Math.max(0, this.duration - 0.5);
        }, { once: true });
      }
      return play.call(this);
    };
  });
});

test("mobilreisen starter direkte fra planetvalget", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await unlock(page, "univers");
  await page.getByRole("button", { name: adiGate }).press("Enter");
  await page.getByText("Skjul billett").click();
  await page.getByText("Vis billett").click();
  await expect(page.getByLabel("Universal access ticket")).toContainText("Adi Expedition 33");
  await page.getByText("Reis til planeten").click();
  const portal = page.getByRole("dialog", { name: "På vei til Adi Expedition 33" });
  await expect(portal).toBeVisible();
  await expect(page).toHaveTitle(/Gestral Briefing/);
  await expect(portal).toHaveCount(0);
  await page.getByRole("button", { name: "Tilbake til universet" }).click({ delay: 950 });
  await expect(page).toHaveURL(/\/2026V\/univers$/);
});

test("direktelenker beholder krav om steiner og finale", async ({ page }) => {
  await unlock(page, "hovedside/camp");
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

test("Minner kan besøkes før Adi", async ({ page }) => {
  await unlock(page, "univers");

  await page.getByRole("button", { name: adiGate }).press("Enter");
  const minnerGate = page.getByRole("button", { name: "Aktiver inngangen til Minner" });
  await minnerGate.press("Enter");
  await expect(page.getByLabel("Universal access ticket")).toContainText("Minner");
  await page.getByText("Reis til planeten").click();
  const trip = page.getByRole("dialog", { name: "På vei til Minner" });
  await expect(trip).toBeVisible();
  await expect(page).toHaveURL(/\/2026V\/minner\/vinterkart$/);
  await expect(page).toHaveTitle("Vinterkartet · Minner");
  await expect(trip).toHaveCount(0, { timeout: 23000 });
  expect((await readSave(page)).minner.warp).toBe("night-wide");
  const gift = page.getByRole("button", { name: "Åpne gaven til Ani" });
  await expect(gift).toBeVisible();
  await expect(page.getByRole("status")).toContainText("Trykk på gaven til Ani");
  await expect(page.getByText("Utforsk Minner")).toHaveCount(0);
  await page.reload();
  await expect(gift).toBeVisible();
  await expect(trip).toHaveCount(0);
  await page.goto("katteplaneten");
  await expect(page).toHaveTitle("Minner");
  await expect(gift).toBeVisible();
  const back = page.getByRole("button", { name: "Tilbake til universet" });
  await back.click();
  await expect(back).toContainText("Hold inne");
  await expect(gift).toBeVisible();
  await back.press("Enter");
  await expect(back).toBeVisible();
  await back.press("Space", { delay: 950 });
  await expect(page).toHaveURL(/\/univers$/);
  await expect(minnerGate).toBeVisible();
  await expect(page.getByRole("button", { name: adiGate })).toBeVisible();
});

test("billetten kan snus, skifter med planeten og virker fra begge sider", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await unlock(page, "univers");
  const minner = page.getByRole("button", { name: "Aktiver inngangen til Minner" });
  const adi = page.getByRole("button", { name: adiGate });
  const positions = () => Promise.all([minner.boundingBox(), adi.boundingBox()]);
  const initialPositions = await positions();
  await minner.click();

  const ticket = page.getByLabel("Universal access ticket");
  const flip = ticket.getByRole("button", { name: "Snu billetten" });
  const travel = ticket.getByRole("button", { name: "Reis til planeten" });
  await expect(ticket.getByRole("heading", { name: "Minner" })).toBeVisible();
  await expect(ticket.getByText("Sete", { exact: true })).toBeVisible();
  await expect(ticket.getByText("C1", { exact: true })).toBeVisible();
  const issuer = ticket.getByText("Granted by Guardian of the galaxy", { exact: true });
  await expect(issuer).toBeVisible();
  await expect(travel).toBeInViewport({ ratio: 1 });
  expect(await positions()).toEqual(initialPositions);
  await flip.click();
  const front = ticket.getByRole("button", { name: "Vis forsiden" });
  await expect(front).toHaveAccessibleDescription("Husk varme klær.");
  await expect(issuer).toBeVisible();
  await front.click();
  await flip.press("Enter");
  await expect(front).toBeVisible();
  expect(await positions()).toEqual(initialPositions);

  await page.setViewportSize({ width: 844, height: 390 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const landscapePositions = await positions();
  await adi.click();
  await expect(ticket.getByRole("heading", { name: "Adi Expedition 33" })).toBeVisible();
  await expect(travel).toBeInViewport({ ratio: 1 });
  await flip.click();
  await expect(front).toHaveAccessibleDescription("Eventyret begynner her.");
  await expect(issuer).toBeVisible();
  expect(await positions()).toEqual(landscapePositions);
  await travel.click();
  await expect(page).toHaveTitle(/Gestral Briefing/);
});

test("trykk i tomrommet lukker menyen til neste planetvalg", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await unlock(page, "univers");
  const adi = page.getByRole("button", { name: adiGate });
  const ticket = page.getByLabel("Universal access ticket");
  const detected = page.getByText("PLANET DETECTED");

  await adi.click();
  await ticket.getByRole("button", { name: "Snu billetten" }).click();
  await page.getByRole("button", { name: /music/i }).click();
  await expect(ticket.getByRole("button", { name: "Vis forsiden" })).toBeVisible();
  await page.mouse.click(195, 350);
  await expect(detected).toHaveCount(0);
  await expect(ticket).toHaveCount(0);
  await expect(adi).toHaveAttribute("aria-pressed", "false");

  await adi.click();
  await expect(ticket.getByRole("heading", { name: "Adi Expedition 33" })).toBeVisible();
  await ticket.getByRole("button", { name: "Skjul billett" }).click();
  await expect(page.getByText("Vis billett")).toBeVisible();
  await page.mouse.click(12, 790);
  await expect(detected).toHaveCount(0);
  await expect(page.getByText("Vis billett")).toHaveCount(0);
  await page.getByRole("button", { name: "Aktiver inngangen til Minner" }).click();
  await expect(ticket.getByRole("heading", { name: "Minner" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(detected).toHaveCount(0);
});

test("Adi fra Gestral til blomsterbrev, med lagret fremdrift og omspill", async ({ page }) => {
  await unlock(page, "univers");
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
    localStorage.setItem("minner_guest_names", JSON.stringify({ creator: "Adi", recipient: "Ani", pet: "Freia" }));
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

test("musikk beholder pause, valgt sang og posisjon gjennom reiser og omlasting", async ({ page }) => {
  // Observe real playback, including any unexpected attempts to start a paused track.
  type MusicWindow = Window & { lastPlayed?: HTMLMediaElement };
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      (window as MusicWindow).lastPlayed = this;
      return play.call(this);
    };
  });

  const pause = page.getByRole("button", { name: "Pause music" });
  const play = page.getByRole("button", { name: "Play music" });
  await unlock(page, "univers");
  await pause.click();
  await expect(play).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: adiGate }).click();
  await page.getByText("Reis til planeten").click();
  await page.getByText("Ta imot Gestral Stone").click();
  await page.getByText("Neste sang").click();
  await expect(page.getByText("Spor 2/2")).toBeVisible();
  await expect(play).toBeVisible();
  expect(await page.evaluate(() => Boolean((window as MusicWindow).lastPlayed))).toBe(false);

  await play.click();
  await expect(pause).toBeVisible();
  await page.evaluate(() => { (window as MusicWindow).lastPlayed!.currentTime = 12; });
  await pause.click();
  await page.getByText("Start Camp-oppdraget").click();
  await expect(page.getByText("Camp-musikk pauset.")).toBeVisible();
  await page.goBack();
  await expect(page.getByText("Spor 2/2")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Spor 2/2")).toBeVisible();
  await expect(play).toBeVisible();
  await play.click();
  await expect(pause).toBeVisible();
  const time = await page.evaluate(() => (window as MusicWindow).lastPlayed!.currentTime);
  expect(time).toBeGreaterThanOrEqual(12);

  await page.evaluate(() => {
    const audio = (window as MusicWindow).lastPlayed!;
    audio.currentTime = audio.duration - 0.25;
  });
  await expect(page.getByText("Spor 1/2")).toBeVisible();
  await expect(pause).toBeVisible();
});
