import { Network } from "@capacitor/network";
import { NetworkConnectivity } from "./network-connectivity";

const network = vi.hoisted(() => ({
  change: (_status: { connected: boolean }) => {},
}));

vi.mock("@capacitor/network", () => ({
  Network: {
    getStatus: vi.fn(async () => ({ connected: false })),
    addListener: vi.fn(async (_event: string, handler: (status: { connected: boolean }) => void) => {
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

    network.change({ connected: false });
    network.change({ connected: true });

    expect(Network.addListener).toHaveBeenCalledWith("networkStatusChange", expect.any(Function));
    expect(listener.mock.calls).toEqual([[false], [true]]);
    expect(connectivity.isOnline()).toBe(true);
  });
});
