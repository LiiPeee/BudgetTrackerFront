import { platform, setPlatformAdapters } from "@/platform";
import { signInWithGoogle } from "@/services/auth";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Auth from "./Auth";

vi.mock("@react-oauth/google", () => ({ GoogleLogin: () => <p>botão da web</p> }));
vi.mock("@/services/auth", async () => {
  const actual = await vi.importActual<typeof import("@/services/auth")>("@/services/auth");
  return { ...actual, signInWithGoogle: vi.fn(async () => ({ accessToken: "a", refreshToken: "r" })) };
});

// A tela de login funciona com um adaptador falso: não sabe se está no navegador ou no aparelho.
describe("entrar com Google no app", () => {
  const original = platform.externalAuth;
  const google = vi.fn<() => Promise<string | null>>();

  beforeEach(() => {
    vi.clearAllMocks();
    setPlatformAdapters({ externalAuth: { hasNativeGoogle: () => true, signInWithGoogle: google } });
  });
  afterEach(() => setPlatformAdapters({ externalAuth: original }));

  const renderAuth = () =>
    render(
      <MemoryRouter>
        <Auth />
      </MemoryRouter>,
    );

  const button = () => screen.getByRole("button", { name: "Continuar com Google" });

  it("usa o seletor do aparelho e envia o token à API", async () => {
    google.mockResolvedValue("token-do-google");
    renderAuth();

    expect(screen.queryByText("botão da web")).not.toBeInTheDocument();
    fireEvent.click(button());

    await waitFor(() => expect(signInWithGoogle).toHaveBeenCalledWith("token-do-google"));
  });

  it("desistir não chama a API", async () => {
    google.mockResolvedValue(null);
    renderAuth();

    fireEvent.click(button());

    await waitFor(() => expect(google).toHaveBeenCalled());
    expect(signInWithGoogle).not.toHaveBeenCalled();
  });

  it("falha do Google mostra um aviso", async () => {
    google.mockRejectedValue(new Error("x"));
    renderAuth();

    fireEvent.click(button());

    await waitFor(() => expect(button()).toBeEnabled());
    expect(signInWithGoogle).not.toHaveBeenCalled();
  });
});
