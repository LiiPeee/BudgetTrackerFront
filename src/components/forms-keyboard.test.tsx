import { ContactFormDialog } from "@/components/contacts/ContactFormDialog";
import { StockFormDialog } from "@/components/stocks/StockFormDialog";
import { contactFormDefaults } from "@/helper/contact";
import { render, screen } from "@testing-library/react";

// No celular, o campo decide qual teclado abre.
describe("teclado de cada campo", () => {
  it("telefone, documento e CEP abrem teclado de números", () => {
    render(<ContactFormDialog editingContact={false} isDialogOpen onOpenChange={vi.fn()} defaultValues={contactFormDefaults} onSubmit={vi.fn()} />);

    expect(screen.getByLabelText("Telefone")).toHaveAttribute("type", "tel");
    expect(screen.getByLabelText("Telefone")).toHaveAttribute("autocomplete", "tel");
    expect(screen.getByLabelText("Documento")).toHaveAttribute("inputmode", "numeric");
    expect(screen.getByLabelText("CEP")).toHaveAttribute("inputmode", "numeric");
    expect(screen.getByLabelText("E-mail")).toHaveAttribute("type", "email");
  });

  it("valores aceitam casas decimais; quantidades, só inteiros", () => {
    render(<StockFormDialog open onOpenChange={vi.fn()} onSubmit={vi.fn()} />);

    expect(screen.getByLabelText("Preço de Compra")).toHaveAttribute("inputmode", "decimal");
    expect(screen.getByLabelText("Quantidade")).toHaveAttribute("inputmode", "numeric");
  });
});
