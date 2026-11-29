// As funções do dia a dia, no app de verdade: lançar, editar, contatos, preferências, contas.
import { type AndroidDevice, expect, type Page, test } from "@playwright/test";
import { type Account, AccountApi, accountIdFromToken, createVerifiedAccount, signInByApi, waitForEmail } from "../support/api";
import { choose, dataRows, dialog, fillTransactionForm } from "../support/ui";
import { APP, closeApp, connect, keepEvidence, launch, open, preparePreferences, screenshot, shell, signIn, tapToShow } from "./device";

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

// TEMPORÁRIO: mede o que acontece ao tocar numa lista logo depois de digitar.
test.only("sonda lista depois de digitar", async () => {
  const page = await launch(device);
  await open(page, "/transactions-list");
  await tapToShow(page, page.getByRole("button", { name: "Nova Transação" }), dialog(page, "Nova Transação"));
  const form = dialog(page, "Nova Transação");
  const paid = form.getByLabel("Pago", { exact: true });
  const keyboard = () => shell("dumpsys input_method").includes("mInputShown=true");
  await page.evaluate(() => {
    const log: string[] = [];
    (window as unknown as { probe: string[] }).probe = log;
    const now = () => Math.round(performance.now());
    window.addEventListener("resize", () => log.push(`${now()} resize ${window.innerHeight}`));
    for (const type of ["pointerdown", "pointerup", "click"]) {
      document.addEventListener(type, (e) => log.push(`${now()} ${type} ${(e as PointerEvent).pointerType ?? ""}`), true);
    }
    new MutationObserver(() => {
      const open = Boolean(document.querySelector('[role="listbox"]'));
      if (open !== log.at(-1)?.endsWith("listbox open")) log.push(`${now()} listbox ${open ? "open" : "closed"}`);
    }).observe(document.body, { childList: true, subtree: true });
  });

  for (const [label, typeFirst] of [["sem teclado", false], ["depois de digitar", true], ["segundo toque", false]] as const) {
    if (typeFirst) {
      await form.getByLabel("Nome da Transação", { exact: true }).click();
      await form.getByLabel("Nome da Transação", { exact: true }).fill("x");
      await page.waitForTimeout(1500);
    }
    const before = keyboard();
    await paid.click();
    await page.waitForTimeout(2000);
    const open = await page.getByRole("listbox").isVisible();
    const log = await page.evaluate(() => (window as unknown as { probe: string[] }).probe.splice(0));
    console.log(`SONDA ${label}: teclado=${before} aberta=${open} ${log.join(" | ")}`);
    if (open) {
      await page.keyboard.press("Escape");
      await page.waitForTimeout(500);
      await page.evaluate(() => (window as unknown as { probe: string[] }).probe.splice(0));
    }
  }
});

const row = (page: Page, text: string) => dataRows(page.getByRole("table")).filter({ hasText: text });

test("E06 lança, marca como pago, edita e exclui uma transação", async () => {
  const page = await launch(device);
  await open(page, "/transactions-list");
  await tapToShow(page, page.getByRole("button", { name: "Nova Transação" }), dialog(page, "Nova Transação"));
  await fillTransactionForm(page, { name: "Pão e leite", amount: 120, contact: "Mercado", category: "Alimentação", type: "Despesa" });
  await dialog(page, "Nova Transação").getByRole("button", { name: "Criar" }).click();

  const created = row(page, "Pão e leite");
  await expect(created).toContainText("120,00");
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

test("teclado: o campo em que se digita continua visível", async () => {
  const page = await launch(device);
  await open(page, "/transactions-list");
  await tapToShow(page, page.getByRole("button", { name: "Nova Transação" }), dialog(page, "Nova Transação"));
  const field = dialog(page, "Nova Transação").getByLabel("Sub Categoria", { exact: true });
  const fullHeight = await page.evaluate(() => window.visualViewport!.height);

  await field.scrollIntoViewIfNeeded();
  await field.click();
  await expect.poll(() => shell("dumpsys input_method")).toContain("mInputShown=true");

  // A área visível encolhe para o teclado, e o campo fica dentro dela.
  await expect.poll(() => page.evaluate(() => window.visualViewport!.height)).toBeLessThan(fullHeight - 100);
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

  await tapToShow(page, page.getByRole("button", { name: "Ativar tema escuro" }), page.getByRole("button", { name: "Ativar tema claro" }));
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
  await page.getByRole("button", { name: "Ativar tema claro" }).click();
});

test("E04 sair de uma conta e entrar em outra não mostra os dados da primeira", async () => {
  const page = await launch(device);
  await open(page, "/contacts");
  await expect(row(page, "Mercado")).toBeVisible();

  const signOut = page.getByRole("button", { name: "Sair" });
  await tapToShow(page, page.getByRole("button", { name: "Abrir menu de navegação" }), signOut);
  await signOut.click();
  await signIn(page, second);

  await page.getByRole("button", { name: "Abrir menu de navegação" }).click();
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

test("E17 versão abaixo da mínima pede atualização", async () => {
  const page = await launch(device);
  await page.route("**/api/AppConfig", (route) =>
    route.fulfill({ json: { minimumAppVersion: "99.0.0" }, headers: { "Access-Control-Allow-Origin": "https://localhost" } }),
  );
  await page.reload();

  await expect(page.getByRole("heading", { name: "Atualize o app" })).toBeVisible();
  await screenshot(page, "10-atualizar");
});
