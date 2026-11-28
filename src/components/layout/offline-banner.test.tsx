import { queryClient } from "@/lib/query-client";
import { onlineManager } from "@tanstack/react-query";
import { act, render, screen } from "@testing-library/react";
import { OfflineBanner } from "./OfflineBanner";

function goOnline(online: boolean) {
  vi.spyOn(navigator, "onLine", "get").mockReturnValue(online);
  act(() => {
    window.dispatchEvent(new Event(online ? "online" : "offline"));
  });
}

describe("falta de conexão", () => {
  afterEach(() => {
    goOnline(true);
    vi.restoreAllMocks();
  });

  it("o aviso aparece sem rede e some quando ela volta", () => {
    render(<OfflineBanner />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();

    goOnline(false);
    expect(screen.getByRole("status")).toHaveTextContent("Sem conexão");

    goOnline(true);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("as consultas acompanham a rede e gravações não ficam na fila", () => {
    const unsubscribe = onlineManager.subscribe(() => undefined);
    goOnline(false);

    expect(onlineManager.isOnline()).toBe(false);
    expect(queryClient.getDefaultOptions().mutations?.networkMode).toBe("always");
    unsubscribe();
  });
});
