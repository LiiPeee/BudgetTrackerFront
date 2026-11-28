import { StockFormDialog } from "@/components/stocks/StockFormDialog";
import { fireEvent, render, screen } from "@testing-library/react";

function renderForm() {
  const onOpenChange = vi.fn();
  render(<StockFormDialog open onOpenChange={onOpenChange} onSubmit={vi.fn()} />);
  return onOpenChange;
}

const close = () => fireEvent.click(screen.getByRole("button", { name: "Close" }));

describe("descartar formulário preenchido", () => {
  it("formulário intocado fecha direto", () => {
    const onOpenChange = renderForm();
    close();
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });

  it("com algo digitado, pergunta antes e continuar editando mantém o texto", () => {
    const onOpenChange = renderForm();
    fireEvent.change(screen.getByLabelText("Ticker"), { target: { value: "PETR4" } });

    close();
    expect(screen.getByRole("alertdialog")).toHaveTextContent("Descartar alterações?");

    fireEvent.click(screen.getByRole("button", { name: "Continuar editando" }));
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Ticker")).toHaveValue("PETR4");
  });

  it("descartar fecha o formulário", () => {
    const onOpenChange = renderForm();
    fireEvent.change(screen.getByLabelText("Ticker"), { target: { value: "PETR4" } });

    close();
    fireEvent.click(screen.getByRole("button", { name: "Descartar" }));

    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
