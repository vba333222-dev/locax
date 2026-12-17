import { defineConfig } from "@playwright/test";

// Throwaway database; the harness wipes it. Create once: createdb locax_e2e
const DB = process.env.E2E_DATABASE_URL ?? "postgres://postgres@/locax_e2e?host=/tmp&port=5433";
// Test-only 32-byte key (never used outside this throwaway harness).
const KEY = "MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY=";
const chrome = process.env.CHROME_PATH ?? "/usr/bin/google-chrome";

/** Full-stack live-rate run: mock exchanges -> real worker -> Next (RATE_MODE=live build in .next-live). */
export default defineConfig({
  testDir: "./e2e/live",
  timeout: 45_000,
  workers: 1,
  fullyParallel: false,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: "http://localhost:3101",
    launchOptions: { executablePath: chrome, args: ["--no-sandbox"] },
    viewport: { width: 1280, height: 800 },
  },
  projects: [{ name: "desktop" }],
  webServer: [
    { command: "npx tsx e2e/live/stack.mts", env: { DATABASE_URL: DB, DATA_ENCRYPTION_KEY: KEY }, url: "http://127.0.0.1:4300/state", reuseExistingServer: false, timeout: 30_000 },
    {
      command: "npx next start -p 3101",
      url: "http://localhost:3101/en",
      reuseExistingServer: false,
      timeout: 60_000,
      env: { NEXT_DIST_DIR: ".next-live", RATE_MODE: "live", MARKET_WORKER_URL: "http://127.0.0.1:4101", DATABASE_URL: DB, ORDERS_ENABLED: "true", ORDERS_RATE_LIMIT_PER_MIN: "1000", ORDERS_MAX_UNPAID_PER_CONTACT: "1000", DATA_ENCRYPTION_KEY: KEY, MARKET_WORKER_TOKEN: "e2e-worker-token-0123456789", ADMIN_COOKIE_INSECURE: "true", ADMIN_LOGIN_RATE_LIMIT: "1000" },
    },
  ],
});
