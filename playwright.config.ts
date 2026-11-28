import { defineConfig, devices } from "@playwright/test";
import { API_URL, FAKE_URL, WEB_PORT, WEB_URL } from "./e2e/support/env";

const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: "./e2e",
  testMatch: "**/*.spec.ts",
  fullyParallel: true,
  forbidOnly: isCI,
  // Teste instável é corrigido, não repetido até passar.
  retries: 0,
  workers: Number(process.env.E2E_WORKERS ?? 2),
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: isCI ? [["list"], ["html", { open: "never" }]] : [["list"]],
  use: {
    baseURL: WEB_URL,
    locale: "pt-BR",
    timezoneId: "America/Sao_Paulo",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    {
      name: "mobile",
      use: {
        ...devices["Pixel 7"],
        browserName: "chromium",
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
  // O PostgreSQL vem de fora (docker local ou serviço do CI); o resto sobe aqui.
  webServer: [
    {
      command: "node e2e/fake-services.mjs",
      url: `${FAKE_URL}/health`,
      reuseExistingServer: !isCI,
      stdout: "ignore",
    },
    {
      command: "node e2e/start-api.mjs",
      // Sem token a API responde 401: está de pé.
      url: `${API_URL}/Category/GetAll`,
      reuseExistingServer: !isCI,
      timeout: 300_000,
      stdout: "pipe",
    },
    {
      command: `npx vite build && npx vite preview --host localhost --port ${WEB_PORT} --strictPort`,
      url: WEB_URL,
      reuseExistingServer: !isCI,
      timeout: 180_000,
      env: { VITE_API_URL: API_URL, VITE_CLIENT_ID: "" },
    },
  ],
});
