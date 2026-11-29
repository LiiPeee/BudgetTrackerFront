// O app de verdade no Android. O Playwright controla a WebView; o que é do sistema (fechar o app,
// botão voltar, modo avião, menu de compartilhamento) vai por adb.
import { type AndroidDevice, expect, test } from "@playwright/test";
import { type Account, AccountApi, accountIdFromToken, createVerifiedAccount, signInByApi } from "../support/api";
import { adb, APP, capture, closeApp, connect, keepEvidence, launch, preparePreferences, screenshot, setSwitch, shell, systemBarsHeight } from "./device";

let device: AndroidDevice;
let account: Account;

test.describe.configure({ mode: "serial" });

test.beforeAll(async ({ playwright }) => {
  device = await connect();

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

// O Playwright exige desestruturar o primeiro argumento.
// eslint-disable-next-line no-empty-pattern
test.afterEach(({}, testInfo) => keepEvidence(testInfo));

test.afterAll(async () => {
  shell("cmd connectivity airplane-mode disable");
  await device?.close();
});

test("abre, entra e respeita a barra de status", async () => {
  const page = await launch(device);
  await preparePreferences(page, [accountId]);
  await expect(page.getByLabel("Email")).toBeVisible();
  await screenshot(page, "1-login");

  // Tocar e segurar não pode abrir "Copiar / Selecionar tudo", como em um site; nos campos, pode.
  const selectable = (selector: string) => page.evaluate((query) => getComputedStyle(document.querySelector(query)!).userSelect, selector);
  expect(await selectable("button")).toBe("none");
  expect(await selectable("input")).toBe("text");
  await page.getByLabel("Email").fill(account.email);
  await page.getByLabel("Senha", { exact: true }).fill(account.password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  await screenshot(page, "2-dashboard");

  // Nada pode ficar embaixo do relógio, e o espaço das barras é reservado uma vez só: ou a WebView
  // encolhe, ou o CSS afasta o conteúdo. As duas coisas juntas deixam faixas vazias.
  const layout = await page.evaluate(() => {
    const style = getComputedStyle(document.body);
    return {
      cssInsets: Number.parseFloat(style.paddingTop) + Number.parseFloat(style.paddingBottom) - bottomNavSpace(),
      shrunkBy: window.screen.height - window.innerHeight,
      headerTop: document.querySelector("header")!.getBoundingClientRect().top,
      screen: window.screen.height,
    };
    // O rodapé do body também guarda o lugar da navegação inferior do app, que não é barra do sistema.
    function bottomNavSpace() {
      return document.querySelector(".bottom-nav") ? 56 : 0;
    }
  });
  const bars = systemBarsHeight();
  const reserved = layout.cssInsets + layout.shrunkBy;
  const detail = JSON.stringify({ ...layout, bars, reserved });
  console.log("barras", detail);
  expect(reserved, detail).toBeGreaterThanOrEqual(bars - 4);
  expect(reserved, detail).toBeLessThanOrEqual(bars + 8);
});

test("E21 fechar e reabrir o app continua conectado", async () => {
  await closeApp(device);
  const page = await launch(device);

  // A rota inicial é a de login; o que prova a sessão guardada é abrir uma tela protegida.
  await page.goto("https://localhost/dashboard");
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
});

test("botão voltar fecha o formulário sem sair da tela", async () => {
  const page = await launch(device);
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
  const page = await launch(device);
  await page.locator(".bottom-nav").getByRole("link", { name: "Transações" }).click();
  await page.getByRole("button", { name: "Exportar CSV" }).click();

  await expect.poll(() => shell("dumpsys activity activities"), { timeout: 30_000 }).toMatch(/ChooserActivity/);
  // Com a folha do sistema na frente, a WebView pausa: a foto não pode esperar animações dela.
  capture("4-compartilhar");
  shell("input keyevent KEYCODE_BACK");
});

test("E23 lembrete agendado no sistema para a conta a pagar; desligando, some", async () => {
  shell(`pm grant ${APP} android.permission.POST_NOTIFICATIONS`);
  const page = await launch(device);
  await page.goto("https://localhost/account");
  const toggle = page.getByRole("switch", { name: "Lembrar das contas a pagar" });
  const scheduled = () =>
    page.evaluate(async () => {
      type Pending = { notifications: Array<{ body: string }> };
      const plugins = (window as unknown as { Capacitor: { Plugins: { LocalNotifications: { getPending(): Promise<Pending> } } } })
        .Capacitor.Plugins;
      return (await plugins.LocalNotifications.getPending()).notifications.map((notification) => notification.body);
    });

  adb("logcat", "-c");
  await setSwitch(page, toggle, true);
  await expect.poll(scheduled).toContain("Aluguel");
  expect(shell("dumpsys alarm")).toContain(APP);
  await screenshot(page, "6-lembretes");

  await setSwitch(page, toggle, false);
  await expect.poll(scheduled).toEqual([]);

  // De novo numa tela recém-carregada, onde o problema aparecia.
  await page.goto("https://localhost/account");
  await setSwitch(page, toggle, true);
  await expect.poll(scheduled).toContain("Aluguel");
  await setSwitch(page, toggle, false);
});

test("E19 modo avião mostra o aviso, que some quando a rede volta", async () => {
  const page = await launch(device);
  const banner = page.getByRole("status").filter({ hasText: "Sem conexão com a internet" });
  await expect(banner).toBeHidden();

  shell("cmd connectivity airplane-mode enable");
  await expect(banner).toBeVisible({ timeout: 30_000 });
  await screenshot(page, "5-sem-conexao");

  shell("cmd connectivity airplane-mode disable");
  await expect(banner).toBeHidden({ timeout: 60_000 });
});
