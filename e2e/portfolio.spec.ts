import type { Page } from "@playwright/test";
import { QUOTE_PRICE } from "./support/env";
import { expect, test } from "./support/fixtures";
import { brl, choose, dataRows, dialog, goTo, notice } from "./support/ui";

type Asset = { ticker: string; name: string; price: number; quantity: number; fixedIncome?: { type: string; cdiRate: number; startDate: string } };

async function addAsset(page: Page, asset: Asset) {
  await page.getByRole("button", { name: "Novo Ativo" }).click();
  const form = dialog(page, "Novo Ativo");
  await form.getByLabel("Ticker").fill(asset.ticker);
  await form.getByLabel("Nome").fill(asset.name);
  await form.getByLabel("Preço de Compra").fill(String(asset.price));
  await form.getByLabel("Quantidade").fill(String(asset.quantity));
  if (asset.fixedIncome) {
    await choose(page, form.getByLabel("Tipo de Ativo"), "Renda Fixa");
    await choose(page, form.getByLabel("Tipo de Renda Fixa"), asset.fixedIncome.type);
    await form.getByLabel("Taxa CDI (% do CDI)").fill(String(asset.fixedIncome.cdiRate));
    await form.getByLabel("Data de Início").fill(asset.fixedIncome.startDate);
  }
  await form.getByRole("button", { name: "Criar" }).click();
  await expect(form).toBeHidden();
  await expect(notice(page, "Ativo salvo com sucesso!").first()).toBeVisible();
}

function daysAgo(days: number): string {
  const date = new Date(Date.now() - days * 86_400_000);
  return date.toISOString().slice(0, 10);
}

test.describe("carteira", () => {
  test("E10 compra a ação duas vezes e aplica duas vezes no mesmo CDB; sem cotação não vira -100%", async ({ page, signedIn }) => {
    void signedIn;
    await goTo(page, "Carteira");
    const table = page.getByRole("table");

    // Duas compras da mesma ação somam numa posição, com preço médio.
    await addAsset(page, { ticker: "PETR4", name: "Petrobras", price: 10, quantity: 2 });
    await addAsset(page, { ticker: "PETR4", name: "Petrobras", price: 20, quantity: 2 });
    const petr = dataRows(table).filter({ hasText: "PETR4" });
    await expect(petr).toHaveCount(1);
    const petrCells = petr.getByRole("cell");
    await expect(petrCells.nth(1)).toHaveText("4");
    await expect(petrCells.nth(2)).toHaveText(brl(QUOTE_PRICE));
    await expect(petrCells.nth(3)).toHaveText(brl(15));
    // (30 - 15) / 15 = +100%
    await expect(petrCells.nth(4)).toHaveText(/^100([.,]0+)?%$/);

    // Cada aplicação de renda fixa tem data e taxa próprias: duas linhas.
    await addAsset(page, { ticker: "CDB BANCO E2E", name: "CDB Banco", price: 1000, quantity: 1, fixedIncome: { type: "CDB", cdiRate: 110, startDate: daysAgo(60) } });
    await addAsset(page, { ticker: "CDB BANCO E2E", name: "CDB Banco", price: 500, quantity: 1, fixedIncome: { type: "CDB", cdiRate: 110, startDate: daysAgo(30) } });
    const cdb = dataRows(table).filter({ hasText: "CDB BANCO E2E" });
    await expect(cdb).toHaveCount(2);
    for (const line of await cdb.all()) {
      const cells = line.getByRole("cell");
      await expect(cells.nth(1)).toHaveText("1");
      // Sem cotação de mercado, a variação vem do CDI: positiva, nunca -100%.
      await expect(cells.nth(4)).toHaveText(/^\d+\.\d{2}%$/);
      await expect(cells.nth(4)).not.toHaveText(/^0\.00%$/);
    }
    await expect(cdb.getByRole("cell").nth(3)).toHaveText(brl(1000));
    await expect(cdb.nth(1).getByRole("cell").nth(3)).toHaveText(brl(500));

    // Ação sem cotação: variação neutra.
    await addAsset(page, { ticker: "SEMCOT3", name: "Sem cotação", price: 10, quantity: 1 });
    const semCotacao = dataRows(table).filter({ hasText: "SEMCOT3" }).getByRole("cell");
    await expect(semCotacao.nth(3)).toHaveText(brl(10));
    await expect(semCotacao.nth(4)).not.toHaveText(/-100/);
    await expect(semCotacao.nth(4)).toHaveText(/^0([.,]0+)?%$/);
  });
});
