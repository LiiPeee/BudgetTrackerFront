import { Network } from "@capacitor/network";
import { NetworkConnectivity } from "./network-connectivity";

const network = vi.hoisted(() => ({
  change: (_status: { connected: boolean; connectionType: string }) => {},
}));

vi.mock("@capacitor/network", () => ({
  Network: {
    getStatus: vi.fn(async () => ({ connected: false, connectionType: "none" })),
    addListener: vi.fn(async (_event: string, handler: (status: { connected: boolean; connectionType: string }) => void) => {
      network.change = handler;
      return { remove: async () => undefined };
    }),
  },
}));

describe("NetworkConnectivity", () => {
  it("lê o estado inicial e avisa só quando ele muda", async () => {
    const connectivity = new NetworkConnectivity();
    const listener = vi.fn();
    connectivity.subscribe(listener);
    await vi.waitFor(() => expect(connectivity.isOnline()).toBe(false));

    network.change({ connected: false, connectionType: "none" });
    network.change({ connected: true, connectionType: "wifi" });

    expect(Network.addListener).toHaveBeenCalledWith("networkStatusChange", expect.any(Function));
    expect(listener.mock.calls).toEqual([[false], [true]]);
    expect(connectivity.isOnline()).toBe(true);
  });

  it("rede que o Android não validou (VPN, Wi-Fi restrito) não conta como sem conexão", async () => {
    const connectivity = new NetworkConnectivity();
    await vi.waitFor(() => expect(connectivity.isOnline()).toBe(false));

    network.change({ connected: false, connectionType: "wifi" });

    expect(connectivity.isOnline()).toBe(true);
  });
});
