import { defineConfig } from "vitest/config";

// every test file boots its own PGlite and runs all migrations: slow when files run side by side on a small machine
export default defineConfig({ test: { hookTimeout: 60_000, testTimeout: 30_000 } });
