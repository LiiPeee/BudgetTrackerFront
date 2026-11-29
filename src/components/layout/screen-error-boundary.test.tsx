import { fireEvent, render, screen } from "@testing-library/react";
import { lazy, Suspense } from "react";
import { ScreenErrorBoundary } from "./ScreenErrorBoundary";

// O código de uma tela é baixado na hora; sem rede, ou depois de um deploy novo, o download falha.
const Broken = lazy(() => Promise.reject(new TypeError("Failed to fetch dynamically imported module")));

describe("tela que não carrega", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
  });
  afterEach(() => vi.restoreAllMocks());

  it("mostra uma explicação em vez de uma página em branco, e deixa tentar de novo", async () => {
    const reload = vi.fn();
    render(
      <ScreenErrorBoundary reload={reload}>
        <Suspense fallback={null}>
          <Broken />
        </Suspense>
      </ScreenErrorBoundary>,
    );

    expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível abrir esta tela");
    fireEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("sem erro, não aparece", () => {
    render(
      <ScreenErrorBoundary>
        <p>conteúdo</p>
      </ScreenErrorBoundary>,
    );

    expect(screen.getByText("conteúdo")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
