import { defineConfig } from "@playwright/test";

const PORT = Number(process.env.E2E_PORT ?? 3100);

/**
 * End-to-end tests run against a production build with an in-memory database
 * and demo accounts (npm run build && npm run e2e). Tests share that database,
 * so they run one at a time.
 */
export default defineConfig({
  testDir: "e2e",
  workers: 1,
  fullyParallel: false,
  retries: 0,
  timeout: 60_000,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "off",
    timezoneId: "America/Chicago",
    launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM || undefined },
  },
  webServer: { command: "npm run start:e2e", url: `http://localhost:${PORT}/api/health`, reuseExistingServer: true, timeout: 120_000 },
});
