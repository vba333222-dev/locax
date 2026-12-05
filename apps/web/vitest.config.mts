import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  // route tests boot PGlite and import the server graph: slow when files run side by side on a small machine
  test: { environment: "node", include: ["src/**/*.test.ts"], hookTimeout: 60_000, testTimeout: 30_000 },
});
