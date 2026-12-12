import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4175/2026V/";

export default defineConfig({
  testDir: "./tests",
  use: { baseURL, channel: "chrome" },
  webServer: {
    command: "npm run build && npm run preview -- --host 127.0.0.1 --port 4175 --strictPort",
    url: baseURL
  }
});
