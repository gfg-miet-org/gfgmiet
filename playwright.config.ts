import { defineConfig } from "@playwright/test";

const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  workers: isCI ? 1 : 2,
  use: {
    baseURL: process.env.BASE_URL || "http://localhost:3100",
    browserName: "chromium",
    trace: "retain-on-failure",
  },
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: isCI ? "npm start" : "npm run dev",
        url: "http://localhost:3100",
        reuseExistingServer: !isCI,
        env: isCI ? {} : { E2E: "1" },
        timeout: 120000,
      },
});
