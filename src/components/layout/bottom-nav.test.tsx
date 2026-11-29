import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { BottomNav } from "./BottomNav";

vi.mock("@/services/contact", () => ({ getAllContacts: vi.fn(async () => []) }));

function renderAt(path: string, onOpenMore = vi.fn()) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[path]}>
        <BottomNav onOpenMore={onOpenMore} />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return onOpenMore;
}

describe("navegação inferior", () => {
  it("leva às telas do dia a dia e marca a atual", () => {
    renderAt("/budgets");

    expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual(["/dashboard", "/transactions-list", "/budgets"]);
    expect(screen.getByRole("link", { current: "page" })).toHaveAttribute("href", "/budgets");
  });

  it("tem o botão de lançar no meio e o resto em Mais", () => {
    const onOpenMore = renderAt("/dashboard");

    fireEvent.click(screen.getByRole("button", { name: "Mais" }));
    expect(onOpenMore).toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Nova Transação" }));
    expect(screen.getByRole("dialog", { name: "Nova Transação" })).toBeInTheDocument();
  });
});
