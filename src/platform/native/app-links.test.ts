import { App } from "@capacitor/app";
import { listenForAppLinks } from "./app-links";

const HOST = "app.example.test";
const PATH = "/verify-email/q1w2e3r4t5y6u7i8o9p0";
const app = vi.hoisted(() => ({ open: (_event: { url: string }) => {}, launchUrl: undefined as string | undefined }));

vi.mock("@capacitor/app", () => ({
  App: {
    addListener: vi.fn(async (_name: string, handler: (event: { url: string }) => void) => {
      app.open = handler;
      return { remove: async () => undefined };
    }),
    getLaunchUrl: vi.fn(async () => (app.launchUrl ? { url: app.launchUrl } : undefined)),
  },
}));

describe("abrir o app por um link", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
    app.launchUrl = undefined;
  });

  it("com o app aberto, vai para a tela do link e avisa o roteador", () => {
    const moved = vi.fn();
    window.addEventListener("popstate", moved);
    listenForAppLinks(HOST);

    app.open({ url: `https://${HOST}${PATH}` });

    expect(window.location.pathname).toBe(PATH);
    expect(moved).toHaveBeenCalled();
    window.removeEventListener("popstate", moved);
  });

  it("app aberto pelo link também chega à tela", async () => {
    app.launchUrl = `https://${HOST}${PATH}`;
    listenForAppLinks(HOST);

    await vi.waitFor(() => expect(window.location.pathname).toBe(PATH));
    expect(App.getLaunchUrl).toHaveBeenCalled();
  });

  it("link de outro site não faz nada", () => {
    listenForAppLinks(HOST);
    app.open({ url: `https://golpe.example${PATH}` });
    expect(window.location.pathname).toBe("/");
  });
});
