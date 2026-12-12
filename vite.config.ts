import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  build: { rollupOptions: { input: ["index.html", "404.html"] } },
  base: mode === "production" ? "/2026V/" : "/"
}));
