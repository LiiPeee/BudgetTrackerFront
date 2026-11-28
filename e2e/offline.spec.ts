import { expect, test } from "./support/fixtures";
import { goTo } from "./support/ui";

test.describe("sem conexão", () => {
  test("E19 sem internet aparece o aviso; quando volta, os dados carregam", async ({ page, context, api, signedIn }) => {
    void signedIn;
    await api.createContact("Padaria Offline");
    const banner = page.getByRole("status").filter({ hasText: "Sem conexão com a internet" });

    await context.setOffline(true);
    await expect(banner).toBeVisible();

    await context.setOffline(false);
    await expect(banner).toBeHidden();

    await goTo(page, "Contatos");
    await expect(page.getByText("Padaria Offline")).toBeVisible();
  });
});
