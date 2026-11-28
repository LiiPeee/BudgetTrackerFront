import { isAppLockEnabled, setAppLockEnabled } from "@/lib/app-lock";
import { platform, setPlatformAdapters } from "@/platform";
import { logOut } from "@/services/auth";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AppLockCard } from "./AppLockCard";
import { LockGate, RELOCK_AFTER_MS } from "./LockGate";

vi.mock("@/services/auth", () => ({ logOut: vi.fn(async () => undefined) }));
vi.mock("@/lib/api", () => ({ getAccessToken: () => "token" }));

const original = platform.biometrics;
const authenticate = vi.fn(async () => true);

const renderGate = () =>
  render(
    <LockGate>
      <p>saldo da conta</p>
    </LockGate>,
  );

function visibility(state: "hidden" | "visible") {
  vi.spyOn(document, "visibilityState", "get").mockReturnValue(state);
  act(() => {
    document.dispatchEvent(new Event("visibilitychange"));
  });
}

describe("bloqueio do app", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    authenticate.mockResolvedValue(true);
    setPlatformAdapters({ biometrics: { isAvailable: async () => true, authenticate } });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    setPlatformAdapters({ biometrics: original });
  });

  it("desligado, o app abre direto", () => {
    renderGate();
    expect(screen.getByText("saldo da conta")).toBeInTheDocument();
    expect(authenticate).not.toHaveBeenCalled();
  });

  it("ligado, nada aparece antes de se identificar", async () => {
    setAppLockEnabled(true);
    authenticate.mockResolvedValue(false);
    renderGate();

    await waitFor(() => expect(authenticate).toHaveBeenCalled());
    expect(screen.queryByText("saldo da conta")).not.toBeInTheDocument();

    authenticate.mockResolvedValue(true);
    fireEvent.click(screen.getByRole("button", { name: "Desbloquear" }));
    expect(await screen.findByText("saldo da conta")).toBeInTheDocument();
  });

  it("entrar com a senha sai da conta e desliga o bloqueio", async () => {
    setAppLockEnabled(true);
    authenticate.mockResolvedValue(false);
    renderGate();

    fireEvent.click(screen.getByRole("button", { name: "Entrar com a senha" }));

    await waitFor(() => expect(logOut).toHaveBeenCalled());
    expect(isAppLockEnabled()).toBe(false);
  });

  it("volta a pedir só depois de um tempo fora", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    setAppLockEnabled(true);
    renderGate();
    expect(await screen.findByText("saldo da conta")).toBeInTheDocument();
    authenticate.mockResolvedValue(false);

    visibility("hidden");
    vi.setSystemTime(Date.now() + 5_000);
    visibility("visible");
    expect(screen.getByText("saldo da conta")).toBeInTheDocument();

    visibility("hidden");
    vi.setSystemTime(Date.now() + RELOCK_AFTER_MS);
    visibility("visible");
    expect(screen.queryByText("saldo da conta")).not.toBeInTheDocument();
  });

  it("ligar o bloqueio exige se identificar", async () => {
    authenticate.mockResolvedValueOnce(false);
    render(<AppLockCard />);
    const toggle = await screen.findByRole("switch");

    fireEvent.click(toggle);
    await waitFor(() => expect(authenticate).toHaveBeenCalledTimes(1));
    expect(isAppLockEnabled()).toBe(false);

    fireEvent.click(toggle);
    await waitFor(() => expect(isAppLockEnabled()).toBe(true));
  });
});
