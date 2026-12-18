import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

// LUTE_BACKEND_DIR and LUTE_PYTHON, for e2e/start-backend.mjs.
if (existsSync(".env")) process.loadEnvFile(".env");

const BACKEND_PORT = 5099;
const FRONTEND_PORT = 5175;
const BACKEND_URL = `http://127.0.0.1:${BACKEND_PORT}`;
// Kept apart from dist, so a test run doesn't replace your build.
const OUT_DIR = "node_modules/.tmp/e2e-dist";
const BROWSER = {
  ...devices["Desktop Chrome"],
  viewport: { width: 1400, height: 900 },
};

export default defineConfig({
  testDir: "e2e",
  // The tests share one backend and change its data.
  workers: 1,
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${FRONTEND_PORT}`,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      testIgnore: "demo.spec.ts",
      use: BROWSER,
    },
    {
      // Clears the demo data, which the other tests use.
      name: "clear demo data",
      testMatch: "demo.spec.ts",
      dependencies: ["chromium"],
      use: BROWSER,
    },
  ],
  webServer: [
    {
      // Fresh demo data on every run.
      command: `node e2e/start-backend.mjs ${BACKEND_PORT}`,
      url: `${BACKEND_URL}/api/versions`,
      reuseExistingServer: false,
      timeout: 120_000,
      gracefulShutdown: { signal: "SIGTERM", timeout: 5_000 },
    },
    {
      // The production build, as users get it, proxying /api to that backend.
      command: `npx vite build --outDir ${OUT_DIR} && npx vite preview --outDir ${OUT_DIR} --port ${FRONTEND_PORT} --strictPort`,
      url: `http://localhost:${FRONTEND_PORT}`,
      env: { LUTE_BACKEND_URL: BACKEND_URL },
      reuseExistingServer: false,
      timeout: 180_000,
    },
  ],
});
