import { SystemBars } from "@capacitor/core";
import { syncSystemBarsWithTheme } from "./system-bars";

const background = vi.hoisted(() => ({ set: vi.fn(async (_options: { color: string }) => undefined) }));

vi.mock("@capacitor/core", () => ({
  SystemBars: { setStyle: vi.fn(async () => undefined) },
  SystemBarsStyle: { Dark: "DARK", Light: "LIGHT" },
  registerPlugin: () => background,
}));

describe("barras do sistema", () => {
  it("ícones e fundo seguem o tema do app, inclusive quando ele muda", async () => {
    const root = document.createElement("html");
    const observer = syncSystemBarsWithTheme(root);
    expect(SystemBars.setStyle).toHaveBeenLastCalledWith({ style: "LIGHT" });
    expect(background.set).toHaveBeenLastCalledWith({ color: "#FFFFFF" });

    root.classList.add("dark");
    await vi.waitFor(() => expect(SystemBars.setStyle).toHaveBeenLastCalledWith({ style: "DARK" }));
    expect(background.set).toHaveBeenLastCalledWith({ color: "#141F38" });
    observer.disconnect();
  });
});
