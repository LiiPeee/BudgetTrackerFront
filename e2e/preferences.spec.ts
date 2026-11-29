import type { Page } from "@playwright/test";
import { expect, test } from "./support/fixtures";
import { choose, closeMenuIfCollapsed, openMenuIfCollapsed } from "./support/ui";

async function expectPreferences(page: Page) {
  // Inglês, tema escuro e valores escondidos.
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  await expect(page.getByText("Income", { exact: true })).toBeVisible();
  await expect(page.locator("html")).toHaveClass(/\bdark\b/);
  await expect(page.getByRole("button", { name: "Show values" })).toBeVisible();
  await expect(page.getByText("••••••").first()).toBeVisible();
  await expect(page.getByText(/R\$\s*\d/)).toHaveCount(0);
}

test.describe("preferências", () => {
  test("E13 troca idioma, tema e esconde valores; mantém após reabrir", async ({ page, signedIn }) => {
    void signedIn;
    await expect(page.getByText("Receitas", { exact: true })).toBeVisible();

    await openMenuIfCollapsed(page);
    await choose(page, page.getByRole("combobox", { name: "Idioma" }), "English");
    await page.getByRole("button", { name: "Switch to dark theme" }).click();
    await closeMenuIfCollapsed(page);
    await page.getByRole("button", { name: "Hide values" }).click();
    await expectPreferences(page);

    await page.reload();
    await expectPreferences(page);
  });
});
