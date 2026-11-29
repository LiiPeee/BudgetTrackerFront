import { TransactionsCompactList } from "@/components/transactions/TransactionsCompactList";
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
  competenceDate: "2026-11-28T00:00:00",
  contact: { id: 9, name: "Mercado" },
  category: { id: 3, name: "ALIMENTACAO" },
};
const salary: TransactionResponse = { ...base, id: 2, name: "Salário", amount: 1000, typeTransaction: 2, paid: true, competenceDate: "2026-11-29T00:00:00" };
const bus = { ...base, id: 3, name: "Ônibus", amount: 5.5, paid: true, competenceDate: "2026-11-29T00:00:00" };

function renderList(onEdit = vi.fn(), transactions = [base, salary, bus]) {
  render(
    <TransactionsCompactList
      transactions={transactions}
      today={new Date(2026, 10, 29)}
      emptyMessage="Nada por aqui"
      onEdit={onEdit}
      onDelete={vi.fn()}
      onTogglePaid={vi.fn()}
    />,
  );
  return onEdit;
}

describe("lista de transações no celular", () => {
  it("agrupa por dia, com o nome do dia e o total dele", () => {
    renderList();

    const days = Array.from(document.querySelectorAll("[data-day]")).map((day) => day.parentElement!.textContent);
    expect(days).toEqual(["Hoje+994,50", "Ontem−50,00"]);
  });

  it("marca só o que está em aberto", () => {
    renderList();

    const open = Array.from(document.querySelectorAll('[data-col="status"]')).filter((cell) => !cell.classList.contains("sr-only"));
    expect(open.map((cell) => cell.textContent)).toEqual(["em aberto"]);
  });

  it("só mostra as ações depois de tocar na linha", () => {
    const onEdit = renderList();
    const toggle = screen.getByRole("button", { name: "Feira" });
    const row = toggle.closest("tr")!;
    const actions = () => row.querySelector('[data-col="actions"]')!;

    expect(actions()).toHaveClass("hidden");
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(actions()).not.toHaveClass("hidden");

    fireEvent.click(within(row).getByRole("button", { name: "Editar transação" }));
    expect(onEdit).toHaveBeenCalledWith(base);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
  });

  it("diz quando não há nada", () => {
    renderList(vi.fn(), []);

    expect(screen.getByText("Nada por aqui")).toBeInTheDocument();
  });
});

describe("a pagar", () => {
  it("lista só as despesas em aberto, a que vence primeiro na frente", () => {
    const soon = { ...base, id: 4, name: "Luz", competenceDate: "2026-11-01T00:00:00" };

    expect(pendingExpenses([base, salary, soon]).map((item) => item.name)).toEqual(["Luz", "Feira"]);
  });
});
