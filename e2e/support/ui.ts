// Ações de tela reaproveitadas pelos cenários. Funcionam no computador e no celular: no celular o
// menu de navegação e o botão "Sair" ficam no menu lateral.
import { type Locator, type Page, expect } from "@playwright/test";
import type { Account } from "./api";

/** "R$ 1.234,56" como o Intl formata (com espaço especial depois de R$). */
export function brl(value: number): RegExp {
  const text = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
  return new RegExp(`R\\$\\s*${text.replace(/\./g, "\\.")}`);
}

/** Mês e ano de hoje no horário de Brasília, deslocados `offset` meses. */
export function monthFromNow(offset: number): { month: number; year: number } {
  const [year, month] = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit" })
    .format(new Date())
    .split("-")
    .map(Number);
  const shifted = new Date(Date.UTC(year, month - 1 + offset, 1));
  return { month: shifted.getUTCMonth() + 1, year: shifted.getUTCFullYear() };
}

export const MONTH_NAMES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

export async function signIn(page: Page, account: Pick<Account, "email" | "password">): Promise<void> {
  await page.goto("/auth");
  await page.getByLabel("Email").fill(account.email);
  await page.getByLabel("Senha", { exact: true }).fill(account.password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

/** Tenta entrar e espera a resposta da API, sem exigir sucesso. */
export async function attemptSignIn(page: Page, email: string, password: string): Promise<number> {
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Senha", { exact: true }).fill(password);
  const [response] = await Promise.all([
    page.waitForResponse((response) => response.url().endsWith("/Auth/SignIn")),
    page.getByRole("button", { name: "Entrar" }).click(),
  ]);
  return response.status();
}

export const isCompact = (page: Page) => (page.viewportSize()?.width ?? 1280) < 768;

// Abaixo de 768 px (breakpoint "md") o restante da navegação fica em "Mais". Decidir pela largura, e
// não por isVisible(), que responde na hora, antes de a barra aparecer.
export async function openMenuIfCollapsed(page: Page): Promise<void> {
  if (!isCompact(page)) return;
  await page.getByRole("button", { name: /^(Mais|More|Más)$/ }).click();
}

export async function closeMenuIfCollapsed(page: Page): Promise<void> {
  if (!isCompact(page)) return;
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
}

/** No celular, as ações da transação aparecem ao tocar na linha. */
export async function showRowActions(row: Locator): Promise<void> {
  await expect(row).toBeVisible();
  const toggle = row.locator("[data-row-toggle]");
  if ((await toggle.count()) && (await toggle.getAttribute("aria-expanded")) === "false") await toggle.click();
}

/** Vai para uma área pela coluna lateral (ou pelo menu "Mais", no celular). */
export async function goTo(page: Page, section: "Início" | "Minha conta" | "Transações" | "Contatos" | "Orçamentos" | "Carteira" | "Relatórios"): Promise<void> {
  await openMenuIfCollapsed(page);
  await page.getByRole("navigation").getByRole("link", { name: section, exact: true }).click();
}

export async function signOut(page: Page): Promise<void> {
  // Idioma, tema e saída ficam em "Minha conta".
  await openMenuIfCollapsed(page);
  await page.getByRole("navigation").getByRole("link", { name: "Minha conta", exact: true }).click();
  await page.getByRole("button", { name: "Sair" }).click();
  await expect(page).toHaveURL(/\/auth$/);
}

/** Escolhe uma opção num select (Radix) ligado a um rótulo. */
export async function choose(page: Page, field: Locator, option: string | RegExp): Promise<void> {
  await field.click();
  await page.getByRole("option", { name: option, exact: typeof option === "string" }).click();
}

export function dialog(page: Page, name: string | RegExp): Locator {
  return page.getByRole("dialog", { name });
}

/** Linhas de dados de uma tabela: sem o cabeçalho e sem a linha única de "nenhum registro". */
export function dataRows(table: Locator): Locator {
  return table.getByRole("row").filter({ has: table.page().getByRole("cell").nth(1) });
}

export type NewTransaction = {
  name: string;
  amount: number;
  contact: string;
  category: string;
  type?: "Receita" | "Despesa";
  paid?: "Sim" | "Não";
  subCategory?: string;
  installments?: { count: number; day: number; first?: "current" | "next" };
};

/** Preenche e envia o formulário "Nova Transação" (o diálogo já aberto). */
export async function fillTransactionForm(page: Page, data: NewTransaction): Promise<void> {
  const form = dialog(page, "Nova Transação");
  await form.getByLabel("Nome da Transação", { exact: true }).fill(data.name);
  await choose(page, form.getByLabel("Pago", { exact: true }), data.paid ?? "Não");
  await choose(page, form.getByLabel("Nome do Contato", { exact: true }), data.contact);

  if (data.installments) {
    await form.getByLabel("Número de Parcelas", { exact: true }).fill(String(data.installments.count));
    await form.getByLabel("Data de Parcela", { exact: true }).fill(String(data.installments.day));
    const first = data.installments.first ?? "next";
    // O padrão é "no próximo mês"; só troca quando pedido.
    if (first === "current") await choose(page, form.getByLabel("Primeira parcela", { exact: true }), /^Neste mês/);
    else await expect(form.getByLabel("Primeira parcela", { exact: true })).toHaveText(/^No próximo mês/);
  }

  await form.getByLabel(data.installments && data.installments.count > 1 ? "Valor da parcela" : "Valor", { exact: true }).fill(String(data.amount));
  if (data.type) await choose(page, form.getByLabel("Tipo", { exact: true }), data.type);
  await choose(page, form.getByLabel("Categoria", { exact: true }), data.category);
  await form.getByLabel("Sub Categoria", { exact: true }).fill(data.subCategory ?? "Geral");
}

/**
 * Mensagem de aviso (toast). Texto exato: o leitor de tela recebe uma cópia com prefixo
 * ("Notification ...") que não deve contar.
 */
export function notice(page: Page, text: string): Locator {
  return page.getByText(text, { exact: true });
}
