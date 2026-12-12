import { expect, test } from "@playwright/test";
import { siteConfig } from "../src/app/siteConfig";

test("direktelenke fra GitHub Pages beholder adresse, kodeordskontroll og lagring", async ({
  page,
  request,
  baseURL
}) => {
  const errorPage = await request.get("404.html");
  expect(errorPage.ok()).toBe(true);
  // Vite preview normally falls back to index.html. Emulate the static host instead.
  let redirects = 0;
  await page.route("**/minner/vinterkart?*", (route) => {
    redirects++;
    return route.fulfill({ response: errorPage, status: 404 });
  });
  await page.goto("./");
  await page.getByLabel("Kodeord").waitFor();
  await page.evaluate(() => localStorage.setItem("ani_minner_power", "restored"));

  const target = new URL("minner/vinterkart?navn=Freia%26Ani&spor=2#lys", baseURL);
  await page.goto(target.href);
  await page.getByLabel("Kodeord").fill(siteConfig.accessCode);
  await expect(page).toHaveURL(target.href);
  await page.getByRole("button", { name: "Åpne universet" }).click();
  await expect(page.getByRole("button", { name: "Vekk Freia" })).toBeVisible();
  await expect(page.locator(".winter")).toHaveAttribute("data-phase", "powered");
  await page.reload();
  await expect(page.getByRole("button", { name: "Vekk Freia" })).toBeVisible();
  await expect(page).toHaveURL(target.href);
  expect(redirects).toBe(2);
});
