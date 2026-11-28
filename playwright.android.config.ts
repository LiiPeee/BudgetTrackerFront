import { defineConfig } from "@playwright/test";
import { API_URL, FAKE_URL } from "./e2e/support/env";

// Cenários "app": o APK de depuração num emulador ou aparelho conectado por adb, contra a API e o
// banco de teste desta máquina. Precisa de `npm run android:sync` com VITE_API_URL=http://localhost:5080/api
// e `gradlew assembleDebug` antes. Os cenários web ficam em playwright.config.ts.
export default defineConfig({
  testDir: "./e2e/android",
  testMatch: "**/*.android.ts",
  workers: 1,
  retries: 0,
  timeout: 180_000,
  expect: { timeout: 20_000 },
  reporter: [["list"]],
  webServer: [
    { command: "node e2e/fake-services.mjs", url: `${FAKE_URL}/health`, reuseExistingServer: !process.env.CI, stdout: "ignore" },
    {
      command: "node e2e/start-api.mjs",
      url: `${API_URL}/Category/GetAll`,
      reuseExistingServer: !process.env.CI,
      timeout: 300_000,
      stdout: "pipe",
    },
  ],
});
