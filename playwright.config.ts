import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4175/2026V/";

export default defineConfig({
  testDir: "./tests",
  use: { baseURL, channel: "chrome" },
  webServer: {
    env: { VITE_SUPABASE_URL: "https://fixture.supabase.co", VITE_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_fixture" },
    command: "npm run typecheck && vite build --outDir dist-tests && node scripts/check-public.mjs dist-tests && vite preview --outDir dist-tests --host 127.0.0.1 --port 4175 --strictPort",
    url: baseURL
  }
});
