import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { BottomNav } from "./BottomNav";

describe("navegação inferior", () => {
  it("leva às telas do dia a dia e marca a atual", () => {
    render(
      <MemoryRouter initialEntries={["/budgets"]}>
        <BottomNav />
      </MemoryRouter>,
    );

    expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([
      "/dashboard",
      "/transactions-list",
      "/budgets",
      "/stocks",
    ]);
    expect(screen.getByRole("link", { current: "page" })).toHaveAttribute("href", "/budgets");
  });
});
