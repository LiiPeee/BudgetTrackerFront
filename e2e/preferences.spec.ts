import type { Page } from "@playwright/test";
import { expect, test } from "./support/fixtures";
import { choose, goTo } from "./support/ui";

async function expectPreferences(page: Page) {
  // Inglês, tema escuro e valores escondidos.
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  await expect(page.locator('[data-summary="income"]')).toContainText("Received");
  await expect(page.locator("html")).toHaveClass(/\bdark\b/);
  await expect(page.getByRole("button", { name: "Show values" })).toBeVisible();
  await expect(page.getByText("••••••").first()).toBeVisible();
  await expect(page.getByText(/R\$\s*\d/)).toHaveCount(0);
}

test.describe("preferências", () => {
  test("E13 troca idioma, tema e esconde valores; mantém após reabrir", async ({ page, signedIn }) => {
    void signedIn;
    await expect(page.locator('[data-summary="income"]')).toContainText("Entrou");

    await goTo(page, "Minha conta");
    await choose(page, page.getByRole("combobox", { name: "Idioma" }), "English");
    await page.getByRole("button", { name: "Switch to dark theme" }).click();
    await page.getByRole("navigation").getByRole("link", { name: "Dashboard", exact: true }).first().click();
    await page.getByRole("button", { name: "Hide values" }).click();
    await expectPreferences(page);

    await page.reload();
    await expectPreferences(page);
  });
});
