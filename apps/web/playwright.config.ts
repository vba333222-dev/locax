import { defineConfig } from "@playwright/test";

const chrome = process.env.CHROME_PATH ?? "/usr/bin/google-chrome";

export default defineConfig({
  testDir: "./e2e",
  testIgnore: ["**/live/**"],
  timeout: 30_000,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: "http://localhost:3100",
    launchOptions: { executablePath: chrome, args: ["--no-sandbox"] },
  },
  projects: [
    { name: "mobile", use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
    { name: "desktop", use: { viewport: { width: 1280, height: 800 } } },
  ],
  webServer: { command: "npx next start -p 3100", url: "http://localhost:3100/en", reuseExistingServer: true, timeout: 60_000 },
});
