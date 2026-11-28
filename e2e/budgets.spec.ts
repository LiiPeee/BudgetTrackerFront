import { expect, test } from "./support/fixtures";
import { choose, dataRows, dialog, goTo, MONTH_NAMES, monthFromNow, notice, signIn } from "./support/ui";
import type { Page } from "@playwright/test";

async function createBudget(page: Page, data: { category: string; month: number; year: number; limit: number }) {
  await page.getByRole("button", { name: "Novo Orçamento" }).click();
  const form = dialog(page, "Novo Orçamento");
  await choose(page, form.getByLabel("Categoria"), data.category);
  await choose(page, form.getByLabel("Mês"), MONTH_NAMES[data.month - 1]);
  await form.getByLabel("Ano").fill(String(data.year));
  await form.getByLabel("Limite").fill(String(data.limit));
  await form.getByRole("button", { name: "Criar" }).click();
}

test.describe("orçamentos", () => {
  test("E09 orçamento de outro mês aparece; duplicado é recusado; gasto acima do limite gera alerta", async ({ page, api, account }) => {
    await api.createContact("Mercado");
    await api.createTransaction({ transactionName: "Compra do mês", amount: 150, type: "Expense", category: "Alimentação", contactName: "Mercado" });

    // Os dados existem antes de entrar: o painel não guarda totais de antes deles.
    await signIn(page, account);
    await goTo(page, "Orçamentos");
    const table = page.getByRole("table");

    // Outro mês: a tela vai para o mês do orçamento criado.
    const next = monthFromNow(1);
    await createBudget(page, { category: "Lazer", ...next, limit: 500 });
    await expect(notice(page, "Orçamento criado com sucesso!")).toBeVisible();
    await expect(page.getByText(`${MONTH_NAMES[next.month - 1]} ${next.year}`, { exact: true })).toBeVisible();
    const lazer = dataRows(table).filter({ hasText: "Lazer" });
    await expect(lazer).toContainText(`${MONTH_NAMES[next.month - 1]}/${next.year}`);
    await expect(lazer).toContainText(/R\$\s*500,00/);

    // O mesmo orçamento de novo é recusado.
    await createBudget(page, { category: "Lazer", ...next, limit: 300 });
    await expect(notice(page, "Já existe um orçamento para essa categoria nesse mês.")).toBeVisible();
    // O formulário está preenchido: fechar pede confirmação.
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Descartar" }).click();
    await expect(dataRows(table).filter({ hasText: "Lazer" })).toHaveCount(1);

    // Neste mês já há 150 gastos em Alimentação: um limite de 100 fica estourado.
    const current = monthFromNow(0);
    await createBudget(page, { category: "Alimentação", ...current, limit: 100 });
    await expect(notice(page, "Orçamento criado com sucesso!").first()).toBeVisible();
    const alimentacao = dataRows(table).filter({ hasText: "Alimentação" });
    await expect(alimentacao).toContainText(/R\$\s*150,00/);
    await expect(alimentacao).toContainText("Acima do limite");
    await expect(page.getByRole("alert").filter({ hasText: "Atenção aos seus orçamentos" })).toContainText("1 acima do limite");

    await goTo(page, "Dashboard");
    await expect(page.getByRole("alert").filter({ hasText: "Atenção aos orçamentos" })).toContainText("1 orçamento acima do limite neste mês.");
  });
});
