import { SystemBars } from "@capacitor/core";
import { syncSystemBarsWithTheme } from "./system-bars";

vi.mock("@capacitor/core", () => ({
  SystemBars: { setStyle: vi.fn(async () => undefined) },
  SystemBarsStyle: { Dark: "DARK", Light: "LIGHT" },
}));

describe("barras do sistema", () => {
  it("seguem o tema do app, inclusive quando ele muda", async () => {
    const root = document.createElement("html");
    const observer = syncSystemBarsWithTheme(root);
    expect(SystemBars.setStyle).toHaveBeenLastCalledWith({ style: "LIGHT" });

    root.classList.add("dark");
    await vi.waitFor(() => expect(SystemBars.setStyle).toHaveBeenLastCalledWith({ style: "DARK" }));
    observer.disconnect();
  });
});
