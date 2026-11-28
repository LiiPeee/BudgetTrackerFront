import { TransactionsPaginatedTable } from "@/components/transactions/TransactionsPaginatedTable";
import type { TransactionResponse } from "@/helper/transaction";
import { render, screen, within } from "@testing-library/react";

const transaction: TransactionResponse = {
  id: 1,
  name: "Feira",
  description: "",
  amount: 50,
  recurrence: "Não",
  typeTransaction: 1,
  contact: { id: 9, name: "Mercado" },
  category: { id: 3, name: "ALIMENTACAO" },
};

function renderTable() {
  render(
    <TransactionsPaginatedTable
      transactions={[transaction]}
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
}

// No celular a linha vira um cartão: cada célula mostra o nome da coluna, que vem do data-label.
describe("lista de transações em tela estreita", () => {
  it("cada célula carrega o nome da sua coluna", () => {
    renderTable();

    const headers = screen.getAllByRole("columnheader").map((header) => header.textContent);
    const [, row] = screen.getAllByRole("row");
    const labels = within(row).getAllByRole("cell").map((cell) => cell.getAttribute("data-label"));

    expect(labels).toEqual(headers);
  });

  it("mantém tabela, linhas e células para leitores de tela mesmo empilhada", () => {
    renderTable();

    expect(screen.getByRole("table")).toHaveAttribute("role", "table");
    for (const row of screen.getAllByRole("row")) expect(row).toHaveAttribute("role", "row");
  });

  it("as ações continuam todas no cartão", () => {
    renderTable();
    const [, row] = screen.getAllByRole("row");

    for (const action of ["Marcar como pago", "Editar transação", "Excluir transação"])
      expect(within(row).getByRole("button", { name: action })).toBeInTheDocument();
  });
});
