import { ExpensePieChart } from "@/components/charts/ExpensePieChart";
import { TransactionsPaginatedTable } from "@/components/transactions/TransactionsPaginatedTable";
import { HideValuesProvider } from "@/contexts/hide-values-context";
import { balanceTone } from "@/helper/utils";
import { getCategoryLabel } from "@/helper/category";
import i18n from "@/i18n";
import en from "@/i18n/locales/en.json";
import es from "@/i18n/locales/es.json";
import ptBR from "@/i18n/locales/pt-BR.json";
import { render, screen } from "@testing-library/react";

describe("saldo do mês", () => {
  it("negativo é vermelho, não verde", () => {
    expect(balanceTone(-120.5)).toBe("text-destructive");
    expect(balanceTone(0)).toBe("text-success");
    expect(balanceTone(80)).toBe("text-success");
  });

  it.each([
    ["pt-BR", ptBR],
    ["en", en],
    ["es", es],
  ])("tem o mesmo nome no resumo e nas transações (%s)", (_language, locale) => {
    expect(locale.dashboard.savings).toBe(locale.transactions.balance);
  });
});

describe("nome da categoria na tela", () => {
  afterEach(() => i18n.changeLanguage("pt-BR"));

  it("segue o idioma e mantém o que não está na lista", async () => {
    await i18n.changeLanguage("en");

    expect(getCategoryLabel("CONFORTO")).toBe("Comfort");
    expect(getCategoryLabel("Alimentação")).toBe("Food");
    expect(getCategoryLabel("Pets")).toBe("Pets");
    expect(getCategoryLabel(undefined)).toBe("-");
  });

  it("é traduzido na lista de transações", async () => {
    await i18n.changeLanguage("en");
    render(
      <TransactionsPaginatedTable
        transactions={[{ id: 1, name: "Sofá", description: "", amount: 50, typeTransaction: 1, recurrence: "Não", contact: { id: 1, name: "Loja" }, category: { id: 3, name: "CONFORTO" } }]}
        currentPage={1}
        totalPages={1}
        totalRecords={1}
        pageSize={10}
        onPageChange={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onTogglePaid={vi.fn()}
      />,
    );

    expect(screen.getByRole("cell", { name: "Comfort" })).toBeInTheDocument();
    expect(screen.queryByText("CONFORTO")).not.toBeInTheDocument();
  });

  it("é traduzido na legenda dos gráficos", async () => {
    await i18n.changeLanguage("en");
    render(
      <HideValuesProvider>
        <ExpensePieChart data={[{ category: "CONFORTO", total: 50, percentage: 100, fill: "#000" }]} totalExpense={50} compact isHidden={false} />
      </HideValuesProvider>,
    );

    expect(screen.getByText("Comfort")).toBeInTheDocument();
  });
});
