import { ApiError } from "@/lib/api";
import { confirmAccountDeletion, requestAccountDeletion } from "@/services/account";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import Account from "./Account";

vi.mock("@/services/account", () => ({
  requestAccountDeletion: vi.fn(async () => undefined),
  confirmAccountDeletion: vi.fn(async () => undefined),
}));

const mockedRequest = vi.mocked(requestAccountDeletion);
const mockedConfirm = vi.mocked(confirmAccountDeletion);

function renderAccount() {
  render(
    <MemoryRouter initialEntries={["/account"]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="/account" element={<Account />} />
        <Route path="/auth" element={<p>tela de login</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

async function sendCode() {
  fireEvent.click(screen.getByRole("button", { name: "Enviar código de confirmação" }));
  return screen.findByLabelText("Código de confirmação");
}

describe("exclusão de conta", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("só apaga depois do código: pede, confirma e volta para o login", async () => {
    renderAccount();
    expect(mockedConfirm).not.toHaveBeenCalled();

    const input = await sendCode();
    expect(mockedRequest).toHaveBeenCalledTimes(1);

    fireEvent.change(input, { target: { value: "123456" } });
    fireEvent.click(screen.getByRole("button", { name: "Excluir minha conta para sempre" }));

    await waitFor(() => expect(mockedConfirm).toHaveBeenCalledWith("123456"));
    expect(await screen.findByText("tela de login")).toBeInTheDocument();
  });

  it("recusa código incompleto sem chamar a API", async () => {
    renderAccount();
    const input = await sendCode();

    fireEvent.change(input, { target: { value: "123" } });
    fireEvent.click(screen.getByRole("button", { name: "Excluir minha conta para sempre" }));

    await waitFor(() => expect(screen.getByLabelText("Código de confirmação")).toHaveAttribute("aria-invalid", "true"));
    expect(mockedConfirm).not.toHaveBeenCalled();
  });

  it("código errado mostra o erro e continua na página", async () => {
    mockedConfirm.mockRejectedValueOnce(new ApiError("Código inválido ou expirado."));
    renderAccount();
    const input = await sendCode();

    fireEvent.change(input, { target: { value: "999999" } });
    fireEvent.click(screen.getByRole("button", { name: "Excluir minha conta para sempre" }));

    expect(await screen.findByText("Código inválido ou expirado.")).toBeInTheDocument();
    expect(screen.queryByText("tela de login")).not.toBeInTheDocument();
  });

  it("falha ao enviar o código mantém o botão de envio", async () => {
    mockedRequest.mockRejectedValueOnce(new Error("rede"));
    renderAccount();

    fireEvent.click(screen.getByRole("button", { name: "Enviar código de confirmação" }));

    expect(await screen.findByText("Não foi possível enviar o código.")).toBeInTheDocument();
    expect(screen.queryByLabelText("Código de confirmação")).not.toBeInTheDocument();
  });
});
