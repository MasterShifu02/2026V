import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  server: {
    fs: { deny: [".env", ".env.*", "*.{crt,pem}", "**/.git/**", "**/.private-minner/**", "**/doc/**", "**/docs/**", "**/work/**", "**/PRIVAT.md", "**/test-results/**"] }
  },
  build: { rollupOptions: { input: ["index.html", "404.html"] } },
  base: mode === "production" ? "/2026V/" : "/"
}));
