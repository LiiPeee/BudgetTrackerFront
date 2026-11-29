import { TransactionsPaginatedTable } from "@/components/transactions/TransactionsPaginatedTable";
import type { TransactionResponse } from "@/helper/transaction";
import { pendingExpenses } from "@/hooks/transaction/pending";
import { fireEvent, render, screen, within } from "@testing-library/react";

const base: TransactionResponse = {
  id: 1,
  name: "Feira",
  description: "",
  amount: 50,
  recurrence: "Não",
  typeTransaction: 1,
  paid: false,
  competenceDate: "2026-11-03T00:00:00",
  contact: { id: 9, name: "Mercado" },
  category: { id: 3, name: "ALIMENTACAO" },
};
const later: TransactionResponse = { ...base, id: 2, name: "Aluguel", paid: true, competenceDate: "2026-11-20T00:00:00" };

function onNarrowScreen() {
  vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
}

function renderList(onEdit = vi.fn()) {
  render(
    <TransactionsPaginatedTable
      transactions={[base, later]}
      currentPage={1}
      totalPages={1}
      totalRecords={2}
      pageSize={10}
      onPageChange={vi.fn()}
      onEdit={onEdit}
      onDelete={vi.fn()}
      onTogglePaid={vi.fn()}
    />,
  );
  return onEdit;
}

afterEach(() => vi.unstubAllGlobals());

describe("lista de transações no celular", () => {
  it("agrupa por dia, o mais recente primeiro, e diz o que está em aberto", () => {
    onNarrowScreen();
    renderList();

    const rows = screen.getAllByRole("row").map((row) => row.textContent ?? "");
    expect(rows.filter((text) => /^\d{2}\/\d{2}\/\d{4}$/.test(text))).toEqual(["20/11/2026", "03/11/2026"]);
    const statuses = screen.getAllByRole("cell").map((cell) => cell.getAttribute("data-status")).filter(Boolean);
    expect(statuses).toEqual(["pago", "em aberto"]);
  });

  it("só mostra as ações depois de tocar na linha", () => {
    onNarrowScreen();
    const onEdit = renderList();
    const row = screen.getByRole("button", { name: "Feira" }).closest("tr")!;
    const actions = () => within(row).getAllByRole("cell", { hidden: true }).at(-1)!;

    expect(actions()).toHaveClass("hidden");
    fireEvent.click(screen.getByRole("button", { name: "Feira" }));
    expect(screen.getByRole("button", { name: "Feira" })).toHaveAttribute("aria-expanded", "true");
    expect(actions()).not.toHaveClass("hidden");

    fireEvent.click(within(row).getByRole("button", { name: "Editar transação" }));
    expect(onEdit).toHaveBeenCalledWith(base);
    expect(screen.getByRole("button", { name: "Feira" })).toHaveAttribute("aria-expanded", "true");
  });
});

describe("a pagar", () => {
  it("lista só as despesas em aberto, a que vence primeiro na frente", () => {
    const soon = { ...base, id: 3, name: "Luz", competenceDate: "2026-11-01T00:00:00" };

    expect(pendingExpenses([base, later, soon]).map((item) => item.name)).toEqual(["Luz", "Feira"]);
  });
});
