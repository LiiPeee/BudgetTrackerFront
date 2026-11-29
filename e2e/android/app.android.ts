// O app de verdade no Android. O Playwright controla a WebView; o que é do sistema (fechar o app,
// botão voltar, modo avião, menu de compartilhamento) vai por adb.
import { _android, type AndroidDevice, expect, type Page, test } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { type Account, AccountApi, accountIdFromToken, createVerifiedAccount, signInByApi } from "../support/api";
import { API_PORT } from "../support/env";

const APP = "app.budgettracker.mobile";
const APK = "android/app/build/outputs/apk/debug/app-debug.apk";
const SCREENSHOTS = "test-results/android";

const adb = (...args: string[]) => execFileSync("adb", args, { maxBuffer: 20 * 1024 * 1024 });
const shell = (command: string) => adb("shell", command).toString();

/** Foto da tela do aparelho, inclusive do que é do sistema. */
function capture(name: string) {
  mkdirSync(SCREENSHOTS, { recursive: true });
  writeFileSync(`${SCREENSHOTS}/${name}.png`, adb("exec-out", "screencap", "-p"));
}

/** Foto de uma tela do app, depois que a transição de entrada termina. */
async function screenshot(page: Page, name: string) {
  await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => undefined))));
  capture(name);
}

let device: AndroidDevice;
let account: Account;

/** Abre o app (ou volta a ele) e devolve a página da WebView. */
async function launch(): Promise<Page> {
  shell(`am start -W -n ${APP}/.MainActivity`);
  const view = await device.webView({ pkg: APP }, { timeout: 60_000 });
  const page = await view.page();
  await page.waitForLoadState("domcontentloaded");
  return page;
}

async function closeApp(): Promise<void> {
  shell(`am force-stop ${APP}`);
  await expect.poll(() => device.webViews().filter((view) => view.pkg() === APP).length).toBe(0);
}

test.describe.configure({ mode: "serial" });

test.beforeAll(async ({ playwright }) => {
  // O emulador do CI é lento, e o aviso "app não responde" de outros apps ficaria na frente do
  // nosso, recebendo os toques e o botão voltar.
  shell("settings put global hide_error_dialogs 1");
  shell("am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS");
  adb("install", "-r", APK);
  shell(`pm clear ${APP}`);
  // A API de teste roda nesta máquina; para o aparelho, é o localhost dele.
  adb("reverse", `tcp:${API_PORT}`, `tcp:${API_PORT}`);
  [device] = await _android.devices({ omitDriverInstall: true });

  const request = await playwright.request.newContext();
  account = await createVerifiedAccount(request, "android");
  const token = await signInByApi(request, account);
  const api = new AccountApi(request, token);
  await api.createContact("Mercado");
  await api.createTransaction({ transactionName: "Compra do mês", amount: 150, type: "Expense", category: "Alimentação", contactName: "Mercado" });
  // Uma parcela em aberto no mês que vem, para o lembrete.
  await api.createTransaction({
    transactionName: "Aluguel", amount: 900, type: "Expense", category: "Alimentação", contactName: "Mercado",
    numberOfInstallment: 1, dateOfInstallment: 15, firstInstallmentInCurrentMonth: false,
  });
  accountId = accountIdFromToken(token);
});

let accountId: string;

// Quando algo falha, guarda o log do Android (mostra cada chamada a plugin) e a tela do momento.
// O Playwright exige desestruturar o primeiro argumento.
// eslint-disable-next-line no-empty-pattern
test.afterEach(({}, testInfo) => {
  if (testInfo.status === testInfo.expectedStatus) return;
  const name = testInfo.title.split(" ")[0];
  capture(`falha-${name}`);
  const lines = adb("logcat", "-d", "-v", "time").toString().split("\n");
  writeFileSync(`${SCREENSHOTS}/falha-${name}.log`, lines.filter((line) => /Capacitor|Console|AndroidRuntime|LocalNotif/.test(line)).join("\n"));
});

test.afterAll(async () => {
  shell("cmd connectivity airplane-mode disable");
  await device?.close();
});

test("abre, entra e respeita a barra de status", async () => {
  const page = await launch();
  // O emulador é em inglês e o tour cobriria a tela.
  await page.evaluate((id) => {
    localStorage.setItem("i18nextLng", "pt-BR");
    localStorage.setItem("product-tour-done", "true");
    localStorage.setItem(`product-tour-done:${id}`, "true");
  }, accountId);
  await page.reload();
  await expect(page.getByLabel("Email")).toBeVisible();
  await screenshot(page, "1-login");

  await page.getByLabel("Email").fill(account.email);
  await page.getByLabel("Senha", { exact: true }).fill(account.password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  await screenshot(page, "2-dashboard");

  // Nada pode ficar embaixo do relógio. O Capacitor resolve de um de dois jeitos, conforme a versão
  // da WebView: encolhe a WebView ou informa as medidas ao CSS.
  const layout = await page.evaluate(() => ({
    cssInset: Number.parseFloat(getComputedStyle(document.body).paddingTop),
    shrunkBy: window.screen.height - window.innerHeight,
    headerTop: document.querySelector("header")!.getBoundingClientRect().top,
  }));
  expect(layout.cssInset + layout.shrunkBy, JSON.stringify(layout)).toBeGreaterThan(0);
  expect(layout.headerTop).toBeGreaterThanOrEqual(layout.cssInset - 1);
});

test("E21 fechar e reabrir o app continua conectado", async () => {
  await closeApp();
  const page = await launch();

  // A rota inicial é a de login; o que prova a sessão guardada é abrir uma tela protegida.
  await page.goto("https://localhost/dashboard");
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
});

test("botão voltar fecha o formulário sem sair da tela", async () => {
  const page = await launch();
  await page.locator(".bottom-nav").getByRole("link", { name: "Transações" }).click();
  await page.getByRole("button", { name: "Nova Transação" }).click();
  const dialog = page.getByRole("dialog", { name: "Nova Transação" });
  await expect(dialog).toBeVisible();
  await screenshot(page, "3-formulario");

  // Se o teclado estiver aberto, o primeiro toque só o fecha.
  await expect(async () => {
    shell("input keyevent KEYCODE_BACK");
    await expect(dialog).toBeHidden({ timeout: 3_000 });
  }).toPass({ timeout: 20_000 });
  await expect(page).toHaveURL(/\/transactions-list$/);
});

test("exportar CSV abre o compartilhamento do sistema", async () => {
  const page = await launch();
  await page.locator(".bottom-nav").getByRole("link", { name: "Transações" }).click();
  await page.getByRole("button", { name: "Exportar CSV" }).click();

  await expect.poll(() => shell("dumpsys activity activities"), { timeout: 30_000 }).toMatch(/ChooserActivity/);
  // Com a folha do sistema na frente, a WebView pausa: a foto não pode esperar animações dela.
  capture("4-compartilhar");
  shell("input keyevent KEYCODE_BACK");
});

test("E23 lembrete agendado no sistema para a conta a pagar; desligando, some", async () => {
  shell(`pm grant ${APP} android.permission.POST_NOTIFICATIONS`);
  const page = await launch();
  await page.goto("https://localhost/account");
  const toggle = page.getByRole("switch", { name: "Lembrar das contas a pagar" });
  const scheduled = () =>
    page.evaluate(async () => {
      type Pending = { notifications: Array<{ body: string }> };
      const plugins = (window as unknown as { Capacitor: { Plugins: { LocalNotifications: { getPending(): Promise<Pending> } } } })
        .Capacitor.Plugins;
      return (await plugins.LocalNotifications.getPending()).notifications.map((notification) => notification.body);
    });

  const errors: string[] = [];
  page.on("console", (message) => errors.push(`${message.type()}: ${message.text()}`.slice(0, 200)));
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
  // O que o app via quando o botão não ligou.
  const state = () =>
    page.evaluate(() => ({
      stored: localStorage.getItem("dueReminders"),
      switches: Array.from(document.querySelectorAll('[role="switch"]'), (el) => `${el.id}=${el.getAttribute("aria-checked")}`),
      alert: document.querySelector('[role="alert"]')?.textContent ?? null,
      path: location.pathname,
    }));

  adb("logcat", "-c");
  // Várias rodadas: a falha é intermitente.
  for (let round = 1; round <= 6; round++) {
    if (round > 1) await page.goto("https://localhost/account");
    await toggle.click();
    await expect(toggle)
      .toBeChecked({ timeout: 10_000 })
      .catch(async (error) => {
        console.log(`rodada ${round}`, JSON.stringify(await state()), JSON.stringify(errors.slice(-15)));
        throw error;
      });
    await expect.poll(scheduled).toContain("Aluguel");
    if (round === 1) {
      expect(shell("dumpsys alarm")).toContain(APP);
      await screenshot(page, "6-lembretes");
    }

    await toggle.click();
    await expect(toggle).not.toBeChecked();
    await expect.poll(scheduled).toEqual([]);
  }
});

test("E19 modo avião mostra o aviso, que some quando a rede volta", async () => {
  const page = await launch();
  const banner = page.getByRole("status").filter({ hasText: "Sem conexão com a internet" });
  await expect(banner).toBeHidden();

  shell("cmd connectivity airplane-mode enable");
  await expect(banner).toBeVisible({ timeout: 30_000 });
  await screenshot(page, "5-sem-conexao");

  shell("cmd connectivity airplane-mode disable");
  await expect(banner).toBeHidden({ timeout: 60_000 });
});
