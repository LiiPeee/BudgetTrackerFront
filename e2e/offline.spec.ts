import { expect, test } from "./support/fixtures";
import { dataRows, goTo, monthFromNow } from "./support/ui";

test.describe("sem conexão", () => {
  test("E19 sem internet aparece o aviso; quando volta, os dados carregam", async ({ page, context, api, signedIn }) => {
    void signedIn;
    await goTo(page, "Orçamentos");
    const banner = page.getByRole("status").filter({ hasText: "Sem conexão com a internet" });

    await context.setOffline(true);
    await expect(banner).toBeVisible();

    // Um mês que a tela ainda não consultou: o pedido fica esperando a rede.
    await api.createBudget({ ...monthFromNow(1), categoryName: "Lazer", limitAmount: 500 });
    await page.getByRole("button", { name: "Próximo mês" }).click();
    const row = dataRows(page.getByRole("table")).filter({ hasText: "Lazer" });
    await expect(row).toHaveCount(0);

    await context.setOffline(false);
    await expect(banner).toBeHidden();
    await expect(row).toBeVisible();
  });
});
