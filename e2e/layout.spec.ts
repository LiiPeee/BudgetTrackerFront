import type { Page } from "@playwright/test";
import { API_URL } from "./support/env";
import { signInByApi } from "./support/api";
import { expect, test } from "./support/fixtures";
import { monthFromNow, signIn } from "./support/ui";

// Os dois tamanhos do plano: um Android pequeno e um intermediário.
const SIZES = [
  { width: 360, height: 640 },
  { width: 390, height: 844 },
];

const SCREENS = ["/dashboard", "/transactions-list", "/contacts", "/budgets", "/stocks", "/reports", "/cdb-history", "/account"];
const PUBLIC_SCREENS = ["/auth", "/forgot-password", "/reset-code?email=a@b.com", "/new-password"];

/**
 * Tudo que rola para o lado: a própria página e qualquer caixa com rolagem horizontal. Também
 * conta o que fica cortado para fora da tela sem rolagem (menos o que é de propósito: enfeites e
 * conteúdo só para leitor de tela).
 */
async function sidewaysOverflow(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const problems: string[] = [];
    const width = document.documentElement.clientWidth;
    const name = (el: Element) => `${el.tagName.toLowerCase()}.${String(el.getAttribute("class") ?? "").slice(0, 80)}`;

    if (document.documentElement.scrollWidth > width) problems.push(`página: ${document.documentElement.scrollWidth}px`);

    for (const el of Array.from(document.querySelectorAll<HTMLElement>("body *"))) {
      const style = getComputedStyle(el);
      if (/(auto|scroll)/.test(style.overflowX) && el.scrollWidth > el.clientWidth + 1) {
        problems.push(`rola: ${name(el)} ${el.scrollWidth}>${el.clientWidth}`);
      }
    }

    for (const el of Array.from(document.querySelectorAll<HTMLElement>("button, a, input, [role=combobox], h1, h2, h3, td, th"))) {
      const box = el.getBoundingClientRect();
      if (box.width === 0 || box.height === 0 || el.closest(".sr-only")) continue;
      if (box.right > width + 1 || box.left < -1) {
        problems.push(`fora da tela: ${name(el)} "${(el.textContent ?? "").trim().slice(0, 40)}" ${Math.round(box.left)}..${Math.round(box.right)}`);
      }
    }
    return problems;
  });
}

async function settle(page: Page) {
  await page.waitForLoadState("networkidle");
  // Gráficos e transições de entrada terminam antes da medida.
  await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => undefined))));
}

test.describe("telas de celular", () => {
  test.beforeEach(({ viewport }) => {
    test.skip((viewport?.width ?? 1280) >= 768, "só nas telas estreitas");
  });

  test("E18 telas públicas não rolam para o lado", async ({ page }) => {
    for (const size of SIZES) {
      await page.setViewportSize(size);
      for (const screen of PUBLIC_SCREENS) {
        await page.goto(screen);
        await settle(page);
        expect.soft(await sidewaysOverflow(page), `${screen} em ${size.width}px`).toEqual([]);
      }
    }
  });

  test("botões e itens de navegação têm pelo menos 44 px de altura", async ({ page, api, signedIn }) => {
    void signedIn;
    await api.createContact("Mercado");

    for (const screen of SCREENS) {
      await page.goto(screen);
      await settle(page);
      const small = await page.evaluate(() =>
        Array.from(document.querySelectorAll<HTMLElement>("main button, header button, .bottom-nav a, [role=combobox]"))
          // Caixas de marcar e interruptores têm a área de toque no rótulo.
          .filter((el) => !["checkbox", "switch"].includes(el.getAttribute("role") ?? ""))
          .map((el) => ({ text: (el.textContent || el.getAttribute("aria-label") || el.id).trim().slice(0, 30), box: el.getBoundingClientRect() }))
          .filter(({ box }) => box.width > 0 && box.height > 0 && box.height < 43.5)
          .map(({ text, box }) => `${text}: ${Math.round(box.height)}px`),
      );
      expect.soft(small, screen).toEqual([]);
    }
  });

  test("E18 telas com dados não rolam para o lado", async ({ page, api, account, request }) => {
    // Nomes longos e valores grandes: o pior caso que um usuário digita.
    const contact = "Supermercado Comercial Nacional Ltda";
    await api.createContact(contact);
    await api.createTransaction({
      transactionName: "Reforma completa do apartamento",
      amount: 123456.78,
      type: "Expense",
      category: "Alimentação",
      contactName: contact,
    });
    const token = await signInByApi(request, account);
    const headers = { Authorization: `Bearer ${token}` };
    const budget = await request.post(`${API_URL}/BudgetLimit/Create`, {
      headers,
      data: { ...monthFromNow(0), categoryName: "Alimentação", limitAmount: 150000 },
    });
    expect(budget.ok(), await budget.text()).toBeTruthy();
    const stock = await request.post(`${API_URL}/Stock/Create`, {
      headers,
      data: { ticker: "PETR4", title: "Petróleo Brasileiro S.A.", price: 12345.67, quantity: 1000, isStock: true },
    });
    expect(stock.ok(), await stock.text()).toBeTruthy();

    await signIn(page, account);

    for (const size of SIZES) {
      await page.setViewportSize(size);
      for (const screen of SCREENS) {
        await page.goto(screen);
        await settle(page);
        expect.soft(await sidewaysOverflow(page), `${screen} em ${size.width}px`).toEqual([]);
      }

      await page.goto("/transactions-list");
      await settle(page);
      await page.getByRole("button", { name: "Nova Transação" }).click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await settle(page);
      expect.soft(await sidewaysOverflow(page), `formulário de transação em ${size.width}px`).toEqual([]);
    }
  });
});
