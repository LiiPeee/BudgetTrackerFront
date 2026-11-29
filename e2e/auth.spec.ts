import { accountIdFromToken, createVerifiedAccount, newAccount, signInByApi, waitForEmail } from "./support/api";
import { expect, skipProductTour, test } from "./support/fixtures";
import { attemptSignIn, dataRows, goTo, notice, signIn, signOut } from "./support/ui";

test.describe("autenticação", () => {
  test("E01 visitante se cadastra, digita o código recebido e entra no painel @smoke", async ({ page, request }) => {
    const account = newAccount("e01");

    await page.goto("/auth");
    await page.getByRole("tab", { name: "Criar Conta" }).click();
    await page.getByLabel("Nome", { exact: true }).fill(account.firstName);
    await page.getByLabel("Sobrenome").fill(account.lastName);
    await page.getByLabel("Email").fill(account.email);
    await page.getByLabel("Senha", { exact: true }).fill(account.password);
    await page.getByRole("button", { name: "Criar Conta" }).click();
    await expect(notice(page, "Enviamos um email de confirmação para o seu email!")).toBeVisible();

    // O e-mail traz o link da tela de verificação e o código.
    const email = await waitForEmail(request, account.email);
    expect(email.link).toContain("/verify-email/");
    await page.goto(email.link!);
    await page.getByLabel("Código de verificação").fill(email.code!);
    await page.getByRole("button", { name: "Verificar código" }).click();
    await expect(notice(page, "Email verificado!")).toBeVisible();
    await expect(page).toHaveURL(/\/auth$/);

    await signIn(page, account);
    await expect(page.getByRole("heading", { name: "Início" })).toBeVisible();
  });

  test("E02 senha errada mostra mensagem clara e, após o limite, a conta é bloqueada", async ({ page, account }) => {
    await page.goto("/auth");

    for (let attempt = 1; attempt <= 5; attempt++) {
      expect(await attemptSignIn(page, account.email, "Senha-Errada-1!")).toBe(401);
      await expect(notice(page, "Email ou senha incorretos.")).toBeVisible();
    }

    // Depois de 5 erros, nem a senha certa entra.
    expect(await attemptSignIn(page, account.email, account.password)).toBe(401);
    await expect(notice(page, "Conta bloqueada por excesso de tentativas. Tente novamente em 15 minutos.")).toBeVisible();
    await expect(page).toHaveURL(/\/auth$/);
  });

  test("E03 esqueceu a senha: código, nova senha, entra; a antiga não vale mais", async ({ page, request, account }) => {
    const newPassword = "Nova-Senha-456?";

    await page.goto("/auth");
    await page.getByRole("link", { name: "Esqueceu sua senha?" }).click();
    // A tela de login também tem um campo "Email": esperar a nova tela antes de digitar.
    await expect(page.getByRole("heading", { name: "Recuperar Senha" })).toBeVisible();
    await page.getByLabel("Email").fill(account.email);
    await page.getByRole("button", { name: "Enviar código de recuperação" }).click();
    await expect(page).toHaveURL(/\/reset-code\?email=/);

    // O primeiro e-mail foi o de confirmação do cadastro; o segundo é o de recuperação.
    const email = await waitForEmail(request, account.email, 1);
    expect(email.subject).toBe("Reset password");
    await page.getByLabel("Código de verificação").fill(email.code!);
    await page.getByRole("button", { name: "Verificar código" }).click();

    await expect(page).toHaveURL(/\/new-password$/);
    await page.getByLabel("Nova senha", { exact: true }).fill(newPassword);
    await page.getByLabel("Confirmar senha").fill(newPassword);
    await page.getByRole("button", { name: "Salvar nova senha" }).click();
    await expect(notice(page, "Senha redefinida com sucesso!")).toBeVisible();
    await expect(page).toHaveURL(/\/auth$/);

    expect(await attemptSignIn(page, account.email, account.password)).toBe(401);
    await expect(notice(page, "Email ou senha incorretos.")).toBeVisible();

    await signIn(page, { email: account.email, password: newPassword });
    await expect(page.getByRole("heading", { name: "Início" })).toBeVisible();
  });

  test("E04 sai da conta A e entra na B: nenhum dado de A aparece", async ({ page, context, request, account: accountA, api: apiA }) => {
    const contactOfA = `Contato de A ${Date.now()}`;
    await apiA.createContact(contactOfA);
    await apiA.createTransaction({ transactionName: "Compra de A", amount: 321, type: "Expense", category: "Alimentação", contactName: contactOfA });

    const accountB = await createVerifiedAccount(request, "e04-b");
    await skipProductTour(context, accountIdFromToken(await signInByApi(request, accountB)));

    await signIn(page, accountA);
    await goTo(page, "Contatos");
    await expect(page.getByRole("cell", { name: contactOfA })).toBeVisible();
    await goTo(page, "Transações");
    await expect(page.getByRole("cell", { name: "Compra de A" })).toBeVisible();

    await signOut(page);
    await signIn(page, accountB);

    await expect(page.getByText(/R\$\s*321,00/)).toHaveCount(0);
    await goTo(page, "Contatos");
    await expect(page.getByText("Nenhum contato cadastrado")).toBeVisible();
    await expect(page.getByText(contactOfA)).toHaveCount(0);

    await goTo(page, "Transações");
    const table = page.getByRole("table");
    // No celular a lista vazia não é uma tabela.
    await expect(page.getByText("Nenhuma transação encontrada")).toBeVisible();
    await expect(dataRows(table)).toHaveCount(0);
    await expect(page.getByText("Compra de A")).toHaveCount(0);
  });

  test("E04 preferências da conta A não passam para a conta B", async ({ page, context, request, account: accountA, api: apiA }) => {
    void apiA;
    const accountB = await createVerifiedAccount(request, "e04-pref-b");
    await skipProductTour(context, accountIdFromToken(await signInByApi(request, accountB)));

    await signIn(page, accountA);
    await page.getByRole("button", { name: "Ocultar valores" }).click();
    await expect(page.getByRole("button", { name: "Exibir valores" })).toBeVisible();
    await signOut(page);

    await signIn(page, accountB);
    await page.reload();
    await expect(page.getByRole("button", { name: "Ocultar valores" })).toBeVisible();
    await expect(page.getByText(/R\$\s*0,00/).first()).toBeVisible();
  });
});
