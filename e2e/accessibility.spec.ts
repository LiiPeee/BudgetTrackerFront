import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, test } from "./support/fixtures";

const PUBLIC_SCREENS = ["/auth", "/forgot-password"];
const SCREENS = ["/dashboard", "/transactions-list", "/contacts", "/budgets", "/stocks", "/reports", "/account"];

async function settle(page: Page) {
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => undefined))));
}

/** Falhas sérias ou críticas das regras WCAG 2.1 A e AA, uma linha por regra e elemento. */
async function violations(page: Page): Promise<string[]> {
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  return violations
    .filter((violation) => violation.impact === "serious" || violation.impact === "critical")
    .flatMap((violation) => violation.nodes.map((node) => `${violation.id}: ${node.target.join(" ")}`.slice(0, 160)));
}

test.describe("acessibilidade", () => {
  test("telas de entrada não têm falhas sérias", async ({ page }) => {
    for (const screen of PUBLIC_SCREENS) {
      await page.goto(screen);
      await settle(page);
      expect.soft(await violations(page), screen).toEqual([]);
    }
  });

  test("telas da conta não têm falhas sérias", async ({ page, api, signedIn }) => {
    void signedIn;
    await api.createContact("Mercado");
    await api.createTransaction({ transactionName: "Compra", amount: 150, type: "Expense", category: "Alimentação", contactName: "Mercado" });

    for (const screen of SCREENS) {
      await page.goto(screen);
      await settle(page);
      expect.soft(await violations(page), screen).toEqual([]);
    }

    await page.goto("/transactions-list");
    await settle(page);
    await page.getByRole("button", { name: "Nova Transação" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await settle(page);
    expect.soft(await violations(page), "formulário de transação").toEqual([]);
  });
});
