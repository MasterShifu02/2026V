import type { Page } from "@playwright/test";

export async function chooseNames(page: Page) {
  await page.getByLabel("Ditt navn").fill("Adi");
  await page.getByLabel("Den du lager reisen til").fill("Ani");
  await page.getByLabel("Kattens navn").fill("Freia");
  await page.getByRole("button", { name: "Åpne universet" }).click();
}

const session = {
  access_token: "mock", refresh_token: "mock-refresh", token_type: "bearer",
  expires_at: Math.floor(Date.now()/1000) + 3600, expires_in: 3600,
  user: { id: "fixture", email: "fixture@example.org" }
};

// Never copy a real photograph or voice into a test fixture.
function silentAudio(seconds: number) {
  const size = seconds * 8000;
  const bytes = Buffer.alloc(44 + size, 128);
  bytes.write("RIFF", 0);
  bytes.writeUInt32LE(36 + size, 4);
  bytes.write("WAVEfmt ", 8);
  bytes.writeUInt32LE(16, 16);
  bytes.writeUInt16LE(1, 20);
  bytes.writeUInt16LE(1, 22);
  bytes.writeUInt32LE(8000, 24);
  bytes.writeUInt32LE(8000, 28);
  bytes.writeUInt16LE(1, 32);
  bytes.writeUInt16LE(8, 34);
  bytes.write("data", 36);
  bytes.writeUInt32LE(size, 40);
  return bytes;
}

export async function mockPrivate(page: Page, loggedIn = true) {
  if (loggedIn) await page.addInitScript(data => localStorage.setItem("minner_auth", JSON.stringify(data)), session);
  await page.route("https://*.supabase.co/**", route => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith("/token")) return route.fulfill({ json: session });
    if (path.endsWith("/logout")) return route.fulfill({status: 204});
    if (path.endsWith("/minner_content")) return route.fulfill({ json: {
      sky: { title: "Testsky", welcome: "Hei {name}", messages: [
        { start: 0, persistent: true, yOffset: 0, desktop: ["Test {name}"], mobile: ["Test {name}"] }
      ] },
      playlist: ["Test 1","Test 2","Test 3","Test 4"], reasons: ["A private test letter"], help: ["Try this", "A test message", "All is well,", "the stars are here."]
    } });
    if (path.includes("/music/")) return route.fulfill({ path: "public/audio/worlds/minner/nordlys.m4a" });
    if (path.endsWith(".webp")) return route.fulfill({path:"public/images/worlds/minner/postcards/norge.svg"});
    const seconds = path.endsWith("milk.m4a") ? 21 : path.endsWith("good-morning.m4a") ? 3 : 6;
    return route.fulfill({body: silentAudio(seconds),contentType:"audio/wav"});
  });
}
