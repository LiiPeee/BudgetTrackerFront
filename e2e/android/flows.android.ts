// As funções do dia a dia, no app de verdade: lançar, editar, contatos, preferências, contas.
import { type AndroidDevice, expect, type Page, test } from "@playwright/test";
import { type Account, AccountApi, accountIdFromToken, createVerifiedAccount, newAccount, signInByApi, signUpByApi, waitForEmail } from "../support/api";
import { choose, dataRows, dialog, fillTransactionForm, showRowActions } from "../support/ui";
import { APP, closeApp, connect, keepEvidence, launch, open, preparePreferences, screenPixel, screenshot, settled, shell, signIn, tapToShow } from "./device";

let device: AndroidDevice;
let first: Account;
let second: Account;

test.describe.configure({ mode: "serial" });

test.beforeAll(async ({ playwright }) => {
  device = await connect();
  const request = await playwright.request.newContext();
  const ids: string[] = [];
  const create = async (label: string) => {
    const account = await createVerifiedAccount(request, label);
    const token = await signInByApi(request, account);
    ids.push(accountIdFromToken(token));
    return { account, api: new AccountApi(request, token) };
  };
  const a = await create("fluxo-a");
  await a.api.createContact("Mercado");
  first = a.account;
  second = (await create("fluxo-b")).account;

  const page = await launch(device);
  await preparePreferences(page, ids);
  await signIn(page, first);
});

// O Playwright exige desestruturar o primeiro argumento.
// eslint-disable-next-line no-empty-pattern
test.afterEach(({}, testInfo) => keepEvidence(testInfo));

test.afterAll(async () => {
  await device?.close();
});

/** A janela do app, como o sistema a descreve. */
function appWindow(): string {
  const windows = shell("dumpsys window windows").split(/(?=Window #\d+ Window\{)/);
  return windows.find((window) => window.split("\n")[0].includes(`${APP}/`)) ?? "";
}

const row = (page: Page, text: string) => dataRows(page.getByRole("table")).filter({ hasText: text });

test("E06 lança, marca como pago, edita e exclui uma transação", async () => {
  const page = await launch(device);
  await open(page, "/transactions-list");
  await tapToShow(page, page.getByRole("button", { name: "Nova Transação" }), dialog(page, "Nova Transação"));
  await fillTransactionForm(page, { name: "Pão e leite", amount: 120, contact: "Mercado", category: "Alimentação", type: "Despesa" });
  await dialog(page, "Nova Transação").getByRole("button", { name: "Criar" }).click();

  const created = row(page, "Pão e leite");
  await expect(created).toContainText("120,00");
  await showRowActions(created);
  await created.getByRole("button", { name: "Marcar como pago" }).click();
  await expect(created.getByRole("button", { name: "Marcar como não pago" })).toBeVisible();

  await created.getByRole("button", { name: "Editar transação" }).click();
  const edit = page.getByRole("dialog");
  await edit.getByLabel("Valor", { exact: true }).fill("150");
  await edit.getByRole("button", { name: "Atualizar" }).click();
  await expect(created).toContainText("150,00");
  await screenshot(page, "7-transacao");

  await created.getByRole("button", { name: "Excluir transação" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Excluir" }).click();
  await expect(created).toHaveCount(0);
});

test("lista abre no primeiro toque, mesmo com o teclado aberto", async () => {
  const page = await launch(device);
  await open(page, "/transactions-list");
  const form = dialog(page, "Nova Transação");
  await tapToShow(page, page.getByRole("button", { name: "Nova Transação" }), form);
  const name = form.getByLabel("Nome da Transação", { exact: true });
  await name.click();
  await name.fill("x");
  await expect.poll(() => shell("dumpsys input_method")).toContain("mInputShown=true");

  await form.getByLabel("Pago", { exact: true }).click();
  // O teclado leva um instante para fechar; a lista tem que continuar aberta depois disso.
  await expect.poll(() => shell("dumpsys input_method")).toContain("mInputShown=false");
  await page.waitForTimeout(1_000);
  await expect(page.getByRole("listbox")).toBeVisible();
  await page.getByRole("option", { name: "Sim", exact: true }).click();
  await expect(form.getByLabel("Pago", { exact: true })).toHaveText("Sim");
});

test("teclado: o campo em que se digita continua visível", async () => {
  const page = await launch(device);
  await open(page, "/transactions-list");
  await tapToShow(page, page.getByRole("button", { name: "Nova Transação" }), dialog(page, "Nova Transação"));
  const field = dialog(page, "Nova Transação").getByLabel("Sub Categoria", { exact: true });
  await field.scrollIntoViewIfNeeded();
  await field.click();
  await expect.poll(() => shell("dumpsys input_method")).toContain("mInputShown=true");

  // A área visível é bem menor que a tela (o teclado ocupa o resto), e o campo fica dentro dela.
  // O formulário já abre com o teclado, então a comparação é com a altura da tela.
  await expect.poll(() => page.evaluate(() => window.screen.height - window.visualViewport!.height)).toBeGreaterThan(200);
  await expect
    .poll(() =>
      field.evaluate((input) => {
        const box = input.getBoundingClientRect();
        return box.top >= 0 && box.bottom <= window.visualViewport!.height + window.visualViewport!.offsetTop + 1;
      }),
    )
    .toBe(true);
  await screenshot(page, "8-teclado");
  shell("input keyevent KEYCODE_BACK");
});

test("E05 cria um contato, edita e exclui", async () => {
  const page = await launch(device);
  await open(page, "/contacts");
  const form = page.getByRole("dialog");
  await tapToShow(page, page.getByRole("button", { name: "Novo Contato" }), form);
  await form.getByLabel("Nome", { exact: true }).fill("Padaria do Bairro");
  await form.getByLabel("E-mail").fill("padaria@e2e.test");
  await form.getByLabel("Telefone").fill("11987654321");
  await form.getByLabel("Documento").fill("12345678000190");
  await choose(page, form.getByLabel("Tipo de Contato"), "Empresa");
  await form.getByLabel("Rua").fill("Rua das Flores, 10");
  await form.getByLabel("Cidade").fill("Campinas");
  await form.getByLabel("Estado").fill("SP");
  await form.getByLabel("CEP").fill("13010-000");
  await form.getByLabel("País").fill("Brasil");
  await form.getByRole("button", { name: "Criar" }).click();

  const contact = row(page, "Padaria do Bairro");
  await expect(contact).toBeVisible();
  await contact.getByRole("button", { name: "Editar contato" }).click();
  await page.getByRole("dialog").getByLabel("Cidade").fill("Ribeirão Preto");
  await page.getByRole("dialog").getByRole("button", { name: "Atualizar" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();

  await contact.getByRole("button", { name: "Excluir contato" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Excluir" }).click();
  await expect(contact).toHaveCount(0);
});

test("E13 tema e valores escondidos continuam depois de fechar o app; escondidos, a tela não pode ser capturada", async () => {
  let page = await launch(device);
  await open(page, "/dashboard");
  expect(appWindow()).not.toMatch(/\bSECURE\b/);

  // Tema e idioma ficam em "Mais".
  const more = page.getByRole("button", { name: "Mais", exact: true });
  await tapToShow(page, more, page.getByRole("button", { name: "Ativar tema escuro" }));
  await page.getByRole("button", { name: "Ativar tema escuro" }).click();
  await expect(page.getByRole("button", { name: "Ativar tema claro" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("button", { name: "Ocultar valores" }).click();
  await expect.poll(appWindow).toMatch(/\bSECURE\b/);

  await closeApp(device);
  page = await launch(device);
  await open(page, "/dashboard");

  await expect(page.locator("html")).toHaveClass(/dark/);
  await expect(page.getByRole("button", { name: "Exibir valores" })).toBeVisible();
  await expect.poll(appWindow).toMatch(/\bSECURE\b/);

  await tapToShow(page, page.getByRole("button", { name: "Exibir valores" }), page.getByRole("button", { name: "Ocultar valores" }));
  await expect.poll(appWindow).not.toMatch(/\bSECURE\b/);
  await screenshot(page, "9-tema-escuro");
  // O fundo atrás do relógio acompanha o tema (no meio da barra, longe dos ícones).
  const brightness = () => screenPixel(540, 40).reduce((sum, value) => sum + value, 0) / 3;
  await expect.poll(brightness).toBeLessThan(90);
  // "more" era da janela anterior ao fechamento do app.
  await page.getByRole("button", { name: "Mais", exact: true }).click();
  await page.getByRole("button", { name: "Ativar tema claro" }).click();
  await page.keyboard.press("Escape");
  await expect.poll(brightness).toBeGreaterThan(200);
});

test("E04 sair de uma conta e entrar em outra não mostra os dados da primeira", async () => {
  const page = await launch(device);
  await open(page, "/contacts");
  await expect(row(page, "Mercado")).toBeVisible();

  const signOut = page.getByRole("button", { name: "Sair" });
  await tapToShow(page, page.getByRole("button", { name: "Mais", exact: true }), signOut);
  await signOut.click();
  await signIn(page, second);

  await page.getByRole("button", { name: "Mais", exact: true }).click();
  await page.getByRole("navigation").getByRole("link", { name: "Contatos", exact: true }).click();
  await expect(page.getByText("Nenhum contato cadastrado")).toBeVisible();
  await expect(page.getByText("Mercado", { exact: true })).toHaveCount(0);
});

test("E16 exclui a conta com o código do e-mail e não entra mais", async ({ request }) => {
  const page = await launch(device);
  await open(page, "/account");
  await tapToShow(page, page.getByRole("button", { name: "Enviar código de confirmação" }), page.getByLabel("Código de confirmação"));
  // O primeiro e-mail foi o de confirmação do cadastro.
  const email = await waitForEmail(request, second.email, 1);
  await page.getByLabel("Código de confirmação").fill(email.code!);
  await page.getByRole("button", { name: "Excluir minha conta para sempre" }).click();

  await expect(page.getByRole("button", { name: "Entrar" })).toBeVisible();
  await page.getByLabel("Email").fill(second.email);
  await page.getByLabel("Senha", { exact: true }).fill(second.password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByText("Email ou senha incorretos.", { exact: true })).toBeVisible();
});

test("E20 o link do e-mail abre a confirmação dentro do app", async ({ request }) => {
  const account = newAccount("link");
  await signUpByApi(request, account);
  const email = await waitForEmail(request, account.email);
  const page = await launch(device);

  // O mesmo caminho que a API manda por e-mail, no site configurado para o app de teste.
  const link = `https://app.example.test/verify-email/${email.verifyId}`;
  shell(`am start -W -a android.intent.action.VIEW -d "${link}" -n ${APP}/.MainActivity`);
  await expect(page).toHaveURL(/\/verify-email\//);

  const code = page.getByLabel("Código de verificação");
  await settled(page);
  await code.fill(email.code!);
  await tapToShow(page, page.getByRole("button", { name: "Verificar código" }), page.getByText("Email verificado!", { exact: true }));
});

test("E17 versão abaixo da mínima pede atualização", async () => {
  const page = await launch(device);
  await page.route("**/api/AppConfig", (route) =>
    route.fulfill({ json: { minimumAppVersion: "99.0.0" }, headers: { "Access-Control-Allow-Origin": "https://localhost" } }),
  );
  await page.reload();

  await expect(page.getByRole("heading", { name: "Atualize o app" })).toBeVisible();
  await screenshot(page, "10-atualizar");
});
