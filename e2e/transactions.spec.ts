import { readFile } from "node:fs/promises";
import type { Locator, Page } from "@playwright/test";
import { expect, test } from "./support/fixtures";
import { brl, choose, dataRows, dialog, fillTransactionForm, goTo, isCompact, MONTH_NAMES, monthFromNow, notice, showRowActions, signIn } from "./support/ui";

function filtersCard(page: Page): Locator {
  return page.locator('[data-tour="filters-card"]');
}

/** Os seletores dos filtros não têm rótulo ligado; o texto do rótulo fica no mesmo bloco. */
function filter(page: Page, label: string): Locator {
  return filtersCard(page).getByText(label, { exact: true }).locator("xpath=..").getByRole("combobox");
}

async function applyFilters(page: Page, filters: { month?: { month: number; year: number }; [label: string]: unknown }) {
  const { month, ...selects } = filters;
  if (isCompact(page)) {
    const toggle = page.getByRole("button", { name: "Filtros", exact: true });
    if ((await toggle.getAttribute("aria-expanded")) === "false") await toggle.click();
  }
  if (month) {
    await choose(page, filter(page, "Mês"), MONTH_NAMES[month.month - 1]);
    await filtersCard(page).getByText("Ano", { exact: true }).locator("xpath=..").getByRole("spinbutton").fill(String(month.year));
  }
  for (const [label, option] of Object.entries(selects)) await choose(page, filter(page, label), option as string);
  await page.getByRole("button", { name: "Consulta por Filtros" }).click();
}

function transactionsTable(page: Page): Locator {
  return page.getByRole("table");
}

function row(page: Page, text: string): Locator {
  return dataRows(transactionsTable(page)).filter({ hasText: text });
}

/** Soma os valores da coluna Valor das linhas listadas, separando receitas e despesas. */
async function sumListed(page: Page): Promise<{ income: number; expense: number }> {
  const totals = { income: 0, expense: 0 };
  for (const line of await dataRows(transactionsTable(page)).all()) {
    const cells = await line.getByRole("cell").allInnerTexts();
    const amount = Number(cells[4].replace(/[^\d,]/g, "").replace(",", "."));
    if (cells[3] === "Receita") totals.income += amount;
    else totals.expense += amount;
  }
  return totals;
}

/** Cartão de resumo (título → cabeçalho → cartão). */
function summaryCard(page: Page, title: string): Locator {
  return page.getByText(title, { exact: true }).locator("xpath=../..");
}

/** Nomes das transações listadas, em ordem alfabética. */
async function listedNames(page: Page): Promise<string[]> {
  const lines = await dataRows(transactionsTable(page)).all();
  return (await Promise.all(lines.map((line) => line.getByRole("cell").nth(1).innerText()))).sort();
}

function ddmmyyyy(day: number, month: number, year: number): string {
  return `${String(day).padStart(2, "0")}/${String(month).padStart(2, "0")}/${year}`;
}

function lastDayOf(month: number, year: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

test.describe("transações", () => {
  test("E06 cria transação, aparece na lista e no painel, edita, marca paga e exclui @smoke", async ({ page, api, account }) => {
    await api.createContact("Padaria");

    // Os dados existem antes de entrar: o painel não guarda totais de antes deles.
    await signIn(page, account);
    await page.getByRole("button", { name: "Nova Transação" }).click();
    await fillTransactionForm(page, { name: "Pão e leite", amount: 123.45, contact: "Padaria", category: "Alimentação", type: "Despesa" });
    await dialog(page, "Nova Transação").getByRole("button", { name: "Criar" }).click();
    await expect(notice(page, "Transação criada com sucesso!")).toBeVisible();

    // Painel: entra nas despesas do mês.
    await expect(summaryCard(page, "Despesas")).toContainText(brl(123.45));
    await expect(summaryCard(page, "Saldo")).toContainText(/-\s*R\$\s*123,45/);

    await goTo(page, "Transações");
    const created = row(page, "Pão e leite");
    await expect(created).toContainText(brl(123.45));
    await expect(created).toContainText("Despesa");
    await expect(created.getByRole("cell").nth(5)).toHaveText("Não");

    await showRowActions(created);
    await created.getByRole("button", { name: "Editar transação" }).click();
    const edit = dialog(page, "Editar Transação");
    await expect(edit.getByLabel("Nome da Transação")).toHaveValue("Pão e leite");
    await edit.getByLabel("Valor", { exact: true }).fill("150");
    await edit.getByRole("button", { name: "Atualizar" }).click();
    await expect(notice(page, "Transação atualizada com sucesso!")).toBeVisible();
    await expect(row(page, "Pão e leite")).toContainText(brl(150));

    await showRowActions(row(page, "Pão e leite"));
    await row(page, "Pão e leite").getByRole("button", { name: "Marcar como pago" }).click();
    await expect(notice(page, "Status de pagamento atualizado com sucesso!")).toBeVisible();
    await expect(row(page, "Pão e leite").getByRole("cell").nth(5)).toHaveText("Sim");
    await expect(row(page, "Pão e leite").getByRole("button", { name: "Marcar como não pago" })).toBeVisible();

    await showRowActions(row(page, "Pão e leite"));
    await row(page, "Pão e leite").getByRole("button", { name: "Excluir transação" }).click();
    await page.getByRole("alertdialog", { name: "Excluir transação?" }).getByRole("button", { name: "Excluir" }).click();
    await expect(notice(page, "Transação excluída com sucesso!")).toBeVisible();
    await expect(row(page, "Pão e leite")).toHaveCount(0);
    await expect(transactionsTable(page).getByText("Nenhuma transação encontrada")).toBeVisible();
  });

  for (const first of ["current", "next"] as const) {
    test(`E07 valor 100 em 3 parcelas no dia 31, começando ${first === "current" ? "neste mês" : "no próximo"}: três lançamentos de 100 em datas válidas`, async ({
      page,
      api,
      account,
    }) => {
        await api.createContact("Loja");

      // Os dados existem antes de entrar: o painel não guarda totais de antes deles.
      await signIn(page, account);
      await goTo(page, "Transações");
      await page.getByRole("button", { name: "Nova Transação" }).click();
      await fillTransactionForm(page, {
        name: "Geladeira",
        amount: 100,
        contact: "Loja",
        category: "Bens Pessoais",
        type: "Despesa",
        installments: { count: 3, day: 31, first },
      });
      // O valor digitado é o de cada parcela.
      await expect(dialog(page, "Nova Transação").getByRole("status")).toHaveText(/Total: 3 parcelas de R\$\s*100,00 = R\$\s*300,00/);
      await dialog(page, "Nova Transação").getByRole("button", { name: "Criar" }).click();
      await expect(notice(page, "Transação criada com sucesso!")).toBeVisible();

      const start = first === "current" ? 0 : 1;
      for (let installment = 1; installment <= 3; installment++) {
        const { month, year } = monthFromNow(start + installment - 1);
        await applyFilters(page, { month: { month, year } });
        const listed = dataRows(transactionsTable(page)).filter({ hasText: "Geladeira" });
        await expect(listed).toHaveCount(1);
        // Mês sem dia 31 vence no último dia do mês.
        await expect(listed.getByRole("cell").nth(0)).toHaveText(ddmmyyyy(Math.min(31, lastDayOf(month, year)), month, year));
        await expect(listed).toContainText(brl(100));
        await expect(listed.getByRole("cell").nth(8)).toHaveText(`${installment}/3`);
      }

      // Antes da primeira parcela e depois da última, nada.
      for (const offset of [start - 1, start + 3]) {
        await applyFilters(page, { month: monthFromNow(offset) });
        await expect(transactionsTable(page).getByText("Nenhuma transação encontrada")).toBeVisible();
      }
    });
  }

  test("E08 cada filtro lista só o que corresponde; sem filtro, a soma da lista bate com o total", async ({ page, api, account }) => {
    await api.createContact("Empresa X");
    await api.createContact("Clube Y");
    await api.createTransaction({ transactionName: "Salário", amount: 1000, type: "Income", category: "Salário", contactName: "Empresa X", paid: true });
    await api.createTransaction({ transactionName: "Supermercado", amount: 200, type: "Expense", category: "Alimentação", contactName: "Empresa X" });
    await api.createTransaction({ transactionName: "Cinema", amount: 50, type: "Expense", category: "Lazer", contactName: "Clube Y", paid: true });
    await api.createTransaction({
      transactionName: "Curso",
      amount: 40,
      type: "Expense",
      category: "Educação",
      contactName: "Clube Y",
      numberOfInstallment: 2,
      dateOfInstallment: 1,
      firstInstallmentInCurrentMonth: true,
    });

    await signIn(page, account);
    await goTo(page, "Transações");
    const rows = dataRows(transactionsTable(page));

    // Sem filtro: tudo do mês, e as somas batem com os cartões.
    await expect(rows).toHaveCount(4);
    const sums = await sumListed(page);
    expect(sums).toEqual({ income: 1000, expense: 290 });
    await expect(summaryCard(page, "Receitas")).toContainText(brl(1000));
    await expect(summaryCard(page, "Despesas")).toContainText(brl(290));
    await expect(summaryCard(page, "Saldo")).toContainText(brl(710));

    await applyFilters(page, { Tipo: "Despesa" });
    await expect(rows).toHaveCount(3);
    await expect.poll(() => listedNames(page)).toEqual(["Cinema", "Curso", "Supermercado"]);

    await applyFilters(page, { Categoria: "Alimentação", Tipo: "Despesa" });
    await expect(rows).toHaveCount(1);
    await expect.poll(() => listedNames(page)).toEqual(["Supermercado"]);

    await applyFilters(page, { Categoria: "Todas as categorias", Contato: "Clube Y", Tipo: "Despesa" });
    await expect(rows).toHaveCount(2);
    await expect.poll(() => listedNames(page)).toEqual(["Cinema", "Curso"]);

    await applyFilters(page, { Contato: "Todos os contatos", Tipo: "Todos os tipos", Pago: "Sim" });
    await expect(rows).toHaveCount(2);
    await expect.poll(() => listedNames(page)).toEqual(["Cinema", "Salário"]);

    // Voltando a "sem filtro", a lista completa volta.
    await applyFilters(page, { Pago: "Todos os status" });
    await expect(rows).toHaveCount(4);
  });

  test("E08 filtro de parcelas lista as compras parceladas", async ({ page, api, account }) => {
    await api.createContact("Escola");
    await api.createTransaction({ transactionName: "Mensalidade avulsa", amount: 90, type: "Expense", category: "Educação", contactName: "Escola" });
    await api.createTransaction({
      transactionName: "Curso",
      amount: 40,
      type: "Expense",
      category: "Educação",
      contactName: "Escola",
      numberOfInstallment: 2,
      dateOfInstallment: 1,
      firstInstallmentInCurrentMonth: true,
    });

    await signIn(page, account);
    await goTo(page, "Transações");
    await expect(dataRows(transactionsTable(page))).toHaveCount(2);
    await applyFilters(page, { Tipo: "Despesa", Parcelas: "Somente parceladas" });
    await expect(dataRows(transactionsTable(page))).toHaveCount(1);
    await expect.poll(() => listedNames(page)).toEqual(["Curso"]);
  });

  test("E12 exporta CSV com as linhas filtradas", async ({ page, api, account }) => {
    await api.createContact("Fornecedor");
    await api.createTransaction({ transactionName: "Aluguel", amount: 1500.5, type: "Expense", category: "Moradia", contactName: "Fornecedor" });
    await api.createTransaction({ transactionName: "Luz", amount: 120, type: "Expense", category: "Moradia", contactName: "Fornecedor", paid: true });
    await api.createTransaction({ transactionName: "Freela", amount: 800, type: "Income", category: "Outros", contactName: "Fornecedor" });

    // Os dados existem antes de entrar: o painel não guarda totais de antes deles.
    await signIn(page, account);
    await goTo(page, "Transações");
    await applyFilters(page, { Tipo: "Despesa" });
    await expect(dataRows(transactionsTable(page))).toHaveCount(2);

    const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Exportar CSV" }).click()]);
    const { month, year } = monthFromNow(0);
    expect(download.suggestedFilename()).toBe(`transacoes-${year}-${String(month).padStart(2, "0")}.csv`);

    const content = (await readFile((await download.path())!, "utf8")).replace(/^\uFEFF/, "");
    const [header, ...lines] = content.split("\r\n");
    expect(header).toBe("Data;Nome;Descrição;Categoria;Tipo;Valor;Contato;Recorrência;Pago;Parcelas");
    expect(lines).toHaveLength(2);
    const byName = Object.fromEntries(lines.map((line) => line.split(";")).map((cells) => [cells[1], cells]));
    expect(Object.keys(byName).sort()).toEqual(["Aluguel", "Luz"]);
    expect(byName.Aluguel[4]).toBe("Despesa");
    expect(byName.Aluguel[5]).toBe("1500,50");
    expect(byName.Luz[8]).toBe("Sim");
    expect(content).not.toContain("Freela");
  });
});
