import { defineConfig, devices } from "@playwright/test";

// Public routes only. Keep the synthetic accounts and database checks in the
// isolated private suite (playwright.pwa.config.ts).
const baseURL = "http://127.0.0.1:3181";
export default defineConfig({
  testDir: "./tests/pwa",
  testMatch: "public.spec.ts",
  outputDir: "./test-results/pwa-public",
  timeout: 45_000,
  reporter: "list",
  use: { baseURL },
  webServer: {
    command: "npm start -- --hostname 127.0.0.1 --port 3181",
    url: baseURL + "/es/install",
    env: { APP_URL: baseURL },
    reuseExistingServer: false,
  },
  projects: [
    { name: "pwa-chrome", use: { ...devices["Desktop Chrome"], channel: "chrome" } },
    { name: "pwa-android", use: { ...devices["Pixel 7"], channel: "chrome" } },
    { name: "pwa-webkit", use: { ...devices["iPhone 13"], browserName: "webkit" } },
  ],
});
