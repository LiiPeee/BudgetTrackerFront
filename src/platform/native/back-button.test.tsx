import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { act, render, screen } from "@testing-library/react";
import { useState } from "react";
import { handleBackButton } from "./back-button";

function Form() {
  const [open, setOpen] = useState(true);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogTitle>Nova Transação</DialogTitle>
        <DialogDescription>formulário</DialogDescription>
      </DialogContent>
    </Dialog>
  );
}

describe("botão voltar", () => {
  const back = vi.spyOn(window.history, "back").mockImplementation(() => undefined);
  const exit = vi.fn();
  beforeEach(() => vi.clearAllMocks());

  it("com um formulário aberto, fecha o formulário e fica na tela", () => {
    render(<Form />);

    act(() => handleBackButton(true, exit));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(back).not.toHaveBeenCalled();
    expect(exit).not.toHaveBeenCalled();
  });

  it("sem nada aberto, volta uma tela", () => {
    handleBackButton(true, exit);
    expect(back).toHaveBeenCalledTimes(1);
  });

  it("na primeira tela, sai do app", () => {
    handleBackButton(false, exit);
    expect(exit).toHaveBeenCalledTimes(1);
  });
});
