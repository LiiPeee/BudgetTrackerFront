import { BudgetsPaginatedTable } from "@/components/budgets/BudgetsPaginatedTable";
import { StocksPaginatedTable } from "@/components/stocks/StocksPaginatedTable";
import { render, screen, within } from "@testing-library/react";

// No celular cada linha vira um cartão; cada célula mostra o nome da coluna (data-label).
function expectStackedRows() {
  expect(screen.getByRole("table")).toHaveAttribute("role", "table");
  const headers = screen.getAllByRole("columnheader").map((header) => header.textContent ?? "");
  const [, row] = screen.getAllByRole("row");
  expect(within(row).getAllByRole("cell").map((cell) => cell.getAttribute("data-label") ?? "")).toEqual(headers);
}

describe("tabelas em tela estreita", () => {
  it("orçamentos", () => {
    render(
      <BudgetsPaginatedTable
        budgets={[{ id: 1, month: 11, year: 2026, categoryName: "LAZER", limitAmount: 100, spentAmount: 50, percentage: 50 }]}
        currentPage={1}
        totalPages={1}
        totalRecords={1}
        pageSize={10}
        onPageChange={vi.fn()}
      />,
    );
    expectStackedRows();
  });

  it("ativos", () => {
    render(
      <StocksPaginatedTable
        stocks={[{ ticker: "PETR4", quantity: 2, priceMarket: 30, priceBuyed: 20, percentage: "50%", isStock: true }]}
        currentPage={1}
        totalPages={1}
        totalRecords={1}
        onPageChange={vi.fn()}
      />,
    );
    expectStackedRows();
  });
});
