import { TransactionsPaginatedTable } from "@/components/transactions/TransactionsPaginatedTable";
import type { TransactionResponse } from "@/helper/transaction";
import { render, screen, within } from "@testing-library/react";

const transaction: TransactionResponse = {
  id: 1,
  name: "Sofá novo",
  description: "",
  amount: 289.9,
  recurrence: "Mensal",
  typeTransaction: 1,
  paid: false,
  competenceDate: "2026-11-28T00:00:00",
  quantityOfInstallment: "1/10",
  contact: { id: 9, name: "Loja" },
  category: { id: 3, name: "CONFORTO" },
};

function renderTable(extra: Partial<TransactionResponse> = {}) {
  render(
    <TransactionsPaginatedTable
      transactions={[{ ...transaction, ...extra }]}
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
  const [, row] = screen.getAllByRole("row");
  const cell = (column: string) => row.querySelector(`[data-col="${column}"]`)!;
  return { row, cell };
}

describe("tabela de transações no computador", () => {
  it("mostra data curta, parcela junto do nome e valor com sinal", () => {
    const { cell } = renderTable();

    expect(cell("date")).toHaveTextContent("28 nov");
    expect(cell("name")).toHaveTextContent("Sofá novo1/10 · Mensal");
    expect(cell("amount")).toHaveTextContent("−Despesa R$ 289,90");
    expect(cell("status")).toHaveTextContent("em aberto");
  });

  it("o que está pago não ocupa a tela, mas o leitor de tela sabe", () => {
    const { cell } = renderTable({ paid: true });

    expect(cell("status").firstElementChild).toHaveClass("sr-only");
    expect(cell("status")).toHaveTextContent("pago");
  });

  it("a paginação fala o idioma da tela", () => {
    renderTable();

    expect(screen.getByRole("link", { name: "Página anterior" })).toHaveTextContent("Anterior");
    expect(screen.getByRole("link", { name: "Próxima página" })).toHaveTextContent("Próxima");
  });

  it("tem as três ações em cada linha", () => {
    const { row } = renderTable();

    for (const action of ["Marcar como pago", "Editar transação", "Excluir transação"])
      expect(within(row).getByRole("button", { name: action })).toBeInTheDocument();
  });
});
