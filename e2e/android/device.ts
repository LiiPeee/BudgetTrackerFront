// O que os cenários do emulador têm em comum: falar com o aparelho por adb e abrir o app.
import { _android, type AndroidDevice, expect, type Locator, type Page, type TestInfo } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
import type { Account } from "../support/api";
import { API_PORT } from "../support/env";

export const APP = "app.budgettracker.mobile";
const APK = "android/app/build/outputs/apk/debug/app-debug.apk";
const SCREENSHOTS = "test-results/android";

export const adb = (...args: string[]) => execFileSync("adb", args, { maxBuffer: 20 * 1024 * 1024 });
export const shell = (command: string) => adb("shell", command).toString();

/** Foto da tela do aparelho, inclusive do que é do sistema. */
export function capture(name: string) {
  mkdirSync(SCREENSHOTS, { recursive: true });
  writeFileSync(`${SCREENSHOTS}/${name}.png`, adb("exec-out", "screencap", "-p"));
}

/** Cor de um ponto da tela do aparelho (o PNG do screencap: 8 bits, sem entrelaçamento). */
export function screenPixel(x: number, y: number): [number, number, number] {
  const png = adb("exec-out", "screencap", "-p");
  const width = png.readUInt32BE(16);
  const channels = png[25] === 6 ? 4 : 3;
  const data: Buffer[] = [];
  for (let at = 8; at < png.length; at += png.readUInt32BE(at) + 12) {
    if (png.toString("ascii", at + 4, at + 8) === "IDAT") data.push(png.subarray(at + 8, at + 8 + png.readUInt32BE(at)));
  }
  const raw = inflateSync(Buffer.concat(data));

  // Cada linha vem filtrada em relação à anterior: é preciso refazer até a linha pedida.
  const stride = width * channels;
  let previous = Buffer.alloc(stride);
  for (let row = 0; row <= y; row++) {
    const start = row * (stride + 1);
    const filter = raw[start];
    const line = Buffer.from(raw.subarray(start + 1, start + 1 + stride));
    for (let i = 0; i < stride; i++) {
      const left = i >= channels ? line[i - channels] : 0;
      const up = previous[i];
      const upLeft = i >= channels ? previous[i - channels] : 0;
      const paeth = () => {
        const p = left + up - upLeft;
        const [a, b, c] = [Math.abs(p - left), Math.abs(p - up), Math.abs(p - upLeft)];
        return a <= b && a <= c ? left : b <= c ? up : upLeft;
      };
      const base = [0, left, up, Math.floor((left + up) / 2)][filter] ?? paeth();
      line[i] = (line[i] + base) & 255;
    }
    previous = line;
  }
  return [previous[x * channels], previous[x * channels + 1], previous[x * channels + 2]];
}

/** Altura somada das barras de status e de navegação, em pixels de CSS. */
export function systemBarsHeight(): number {
  const dump = shell("dumpsys window displays");
  const bars = new Map<string, number>();
  for (const [, type, left, top, right, bottom] of dump.matchAll(/type=(statusBars|navigationBars) frame=\[(\d+),(\d+)\]\[(\d+),(\d+)\]/g)) {
    // A barra é uma faixa horizontal: a altura é a menor medida do retângulo.
    bars.set(type, Math.min(Number(bottom) - Number(top), Number(right) - Number(left)));
  }
  expect(bars.size, `barras não encontradas em: ${dump.slice(0, 1500)}`).toBe(2);
  const density = Number(shell("wm density").match(/(\d+)\s*$/)![1]) / 160;
  return [...bars.values()].reduce((sum, height) => sum + height, 0) / density;
}

/** Espera a transição de entrada da tela terminar. */
export const settled = (page: Page) =>
  page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => undefined))));

/** Foto de uma tela do app, depois que a transição de entrada termina. */
export async function screenshot(page: Page, name: string) {
  await settled(page);
  capture(name);
}

/**
 * Deixa o interruptor no estado pedido. Logo depois de carregar uma tela, a WebView às vezes
 * descarta o toque (o app nem o recebe); só toca de novo se nada mudou.
 */
export async function setSwitch(page: Page, toggle: Locator, on: boolean) {
  await settled(page);
  await expect(async () => {
    if ((await toggle.isChecked()) !== on) await toggle.click();
    await expect(toggle).toBeChecked({ checked: on, timeout: 3_000 });
  }).toPass({ timeout: 30_000 });
}

/**
 * Primeiro toque numa tela recém-carregada: a WebView às vezes o descarta (ver setSwitch). Só toca
 * de novo se o que se esperava não apareceu.
 */
export async function tapToShow(page: Page, target: Locator, appears: Locator) {
  await settled(page);
  await expect(async () => {
    if (!(await appears.isVisible())) await target.click();
    await expect(appears).toBeVisible({ timeout: 3_000 });
  }).toPass({ timeout: 30_000 });
}

/** Instala o APK do zero e conecta ao aparelho. */
export async function connect(): Promise<AndroidDevice> {
  // O emulador do CI é lento, e o aviso "app não responde" de outros apps ficaria na frente do
  // nosso, recebendo os toques e o botão voltar.
  shell("settings put global hide_error_dialogs 1");
  shell("am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS");
  adb("install", "-r", APK);
  shell(`pm clear ${APP}`);
  // A API de teste roda nesta máquina; para o aparelho, é o localhost dele.
  adb("reverse", `tcp:${API_PORT}`, `tcp:${API_PORT}`);
  const [device] = await _android.devices({ omitDriverInstall: true });
  return device;
}

/** Abre o app (ou volta a ele) e devolve a página da WebView. */
export async function launch(device: AndroidDevice): Promise<Page> {
  shell(`am start -W -n ${APP}/.MainActivity`);
  const view = await device.webView({ pkg: APP }, { timeout: 60_000 });
  const page = await view.page();
  await page.waitForLoadState("domcontentloaded");
  return page;
}

/**
 * Fecha o app como o sistema faria: a pessoa sai para a tela inicial e depois o processo morre.
 * A espera é a da própria WebView, que grava o localStorage no disco alguns segundos depois.
 */
export async function closeApp(device: AndroidDevice): Promise<void> {
  shell("input keyevent KEYCODE_HOME");
  await new Promise((resolve) => setTimeout(resolve, 8_000));
  shell(`am force-stop ${APP}`);
  await expect.poll(() => device.webViews().filter((view) => view.pkg() === APP).length).toBe(0);
}

/** O emulador é em inglês e o tour guiado cobriria a tela. */
export async function preparePreferences(page: Page, accountIds: string[]) {
  await page.evaluate((ids) => {
    localStorage.setItem("i18nextLng", "pt-BR");
    localStorage.setItem("product-tour-done", "true");
    for (const id of ids) localStorage.setItem(`product-tour-done:${id}`, "true");
  }, accountIds);
  await page.reload();
}

export async function signIn(page: Page, account: Pick<Account, "email" | "password">) {
  await page.getByLabel("Email").fill(account.email);
  await page.getByLabel("Senha", { exact: true }).fill(account.password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
}

/** Abre uma tela pelo endereço, como o app a serve. */
export async function open(page: Page, path: string) {
  await page.goto(`https://localhost${path}`);
  await settled(page);
}

/** Quando um cenário falha, guarda a tela e o log do Android (mostra cada chamada a plugin). */
export function keepEvidence(testInfo: TestInfo) {
  if (testInfo.status === testInfo.expectedStatus) return;
  const name = testInfo.title.split(" ")[0];
  capture(`falha-${name}`);
  const lines = adb("logcat", "-d", "-v", "time").toString().split("\n");
  writeFileSync(`${SCREENSHOTS}/falha-${name}.log`, lines.filter((line) => /Capacitor|Console|AndroidRuntime|LocalNotif/.test(line)).join("\n"));
}
