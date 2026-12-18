import { defineConfig, devices } from "@playwright/test";

const WEB_ORIGIN = "http://127.0.0.1:4173";
const API_ORIGIN = "http://127.0.0.1:3001";

export default defineConfig({
  testDir: "./e2e",
  timeout: 30_000,
  expect: { timeout: 7_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: WEB_ORIGIN,
    trace: "retain-on-failure",
  },
  webServer: [
    {
      command: "node dist/server.js",
      cwd: "../api",
      url: `${API_ORIGIN}/api/health`,
      reuseExistingServer: true,
      timeout: 30_000,
      env: {
        NODE_ENV: "development",
        API_HOST: "127.0.0.1",
        API_PORT: "3001",
        LOG_LEVEL: "warn",
        CORS_ORIGIN: WEB_ORIGIN,
        AUTH_DEV_MAILBOX: "true",
        SESSION_COOKIE_SECURE: "false",
      },
    },
    {
      command: "pnpm exec vite preview --host 127.0.0.1 --port 4173",
      url: WEB_ORIGIN,
      reuseExistingServer: true,
      timeout: 30_000,
    },
  ],
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
