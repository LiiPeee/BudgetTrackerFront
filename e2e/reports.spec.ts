import { expect, test } from "./support/fixtures";
import { dataRows, goTo, signIn } from "./support/ui";

test.describe("relatórios", () => {
  test("E11 clica numa categoria do relatório e vê as transações dela", async ({ page, api, account }) => {
    await api.createContact("Vários");
    await api.createTransaction({ transactionName: "Feira", amount: 80, type: "Expense", category: "Alimentação", contactName: "Vários" });
    await api.createTransaction({ transactionName: "Restaurante", amount: 45, type: "Expense", category: "Alimentação", contactName: "Vários" });
    await api.createTransaction({ transactionName: "Show", amount: 20, type: "Expense", category: "Lazer", contactName: "Vários" });
    await api.createTransaction({ transactionName: "Bônus", amount: 500, type: "Income", category: "Salário", contactName: "Vários" });

    // Os dados existem antes de entrar: o painel não guarda totais de antes deles.
    await signIn(page, account);
    await goTo(page, "Relatórios");
    const category = page.getByRole("button").filter({ hasText: /Alimenta/i });
    await expect(category).toContainText(/R\$\s*125,00/);
    await category.click();

    await expect(page).toHaveURL(/\/transactions-list$/);
    const rows = dataRows(page.getByRole("table"));
    await expect(rows).toHaveCount(2);
    await expect(rows.filter({ hasText: "Feira" })).toHaveCount(1);
    await expect(rows.filter({ hasText: "Restaurante" })).toHaveCount(1);
    await expect(page.getByText("Show", { exact: true })).toHaveCount(0);
  });
});
