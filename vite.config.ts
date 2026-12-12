import { readFileSync } from "node:fs";

import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const { version } = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8"));

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    {
      // Vite does not process the inline script of index.html, so fill in the version shown in the footer here.
      name: "synapse-admin-version",
      transformIndexHtml: html => html.replace("__SYNAPSE_ADMIN_VERSION__", JSON.stringify(version)),
    },
  ],
  server: {
    host: true,
  },
  base: "./",
  build: {
    chunkSizeWarningLimit: 1500,
    sourcemap: mode === "development",
  },
  test: {
    globals: true,
    environment: "happy-dom",
    setupFiles: "./src/vitest.setup.ts",
    exclude: ["e2e/**"],
    coverage: {
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/**/*.test.{ts,tsx}", "src/vitest.setup.ts"],
      reporter: ["text", "html", "json-summary"],
    },
  },
  ssr: {
    noExternal: ["react-dropzone", "react-admin", "ra-ui-materialui"],
  },
}));
