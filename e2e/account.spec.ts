import { waitForEmail } from "./support/api";
import { expect, test } from "./support/fixtures";
import { attemptSignIn, notice, openMenuIfCollapsed } from "./support/ui";

test.describe("minha conta", () => {
  test("E14 exclui a conta com o código do e-mail; depois não entra mais @smoke", async ({ page, request, account, signedIn }) => {
    void signedIn;

    // No celular o link fica no menu lateral; no computador, no cabeçalho.
    await openMenuIfCollapsed(page);
    await page.locator('a[href="/account"]:visible').first().click();
    await expect(page.getByRole("heading", { name: "Minha conta" })).toBeVisible();

    await page.getByRole("button", { name: "Enviar código de confirmação" }).click();
    // O primeiro e-mail foi o de confirmação do cadastro.
    const email = await waitForEmail(request, account.email, 1);
    expect(email.subject).toBe("Código para excluir sua conta");

    // Código errado não apaga nada.
    await page.getByLabel("Código de confirmação").fill(email.code === "000000" ? "111111" : "000000");
    await page.getByRole("button", { name: "Excluir minha conta para sempre" }).click();
    await expect(page.getByText("Código inválido ou expirado.").first()).toBeVisible();
    await expect(page).toHaveURL(/\/account$/);

    await page.getByLabel("Código de confirmação").fill(email.code!);
    await page.getByRole("button", { name: "Excluir minha conta para sempre" }).click();
    await expect(notice(page, "Sua conta foi excluída.")).toBeVisible();
    await expect(page).toHaveURL(/\/auth$/);

    expect(await attemptSignIn(page, account.email, account.password)).toBe(401);
  });
});
