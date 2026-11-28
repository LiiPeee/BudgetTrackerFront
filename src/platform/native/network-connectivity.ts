import { Network } from "@capacitor/network";
import type { Connectivity } from "@/platform/ports/connectivity";

/** Estado da rede pelo sistema do aparelho, mais confiável que o navigator.onLine da WebView. */
export class NetworkConnectivity implements Connectivity {
  private online = true;
  private readonly listeners = new Set<(online: boolean) => void>();

  constructor() {
    void Network.getStatus().then((status) => this.update(status.connected));
    void Network.addListener("networkStatusChange", (status) => this.update(status.connected));
  }

  isOnline(): boolean {
    return this.online;
  }

  subscribe(listener: (online: boolean) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private update(online: boolean): void {
    if (online === this.online) return;
    this.online = online;
    this.listeners.forEach((listener) => listener(online));
  }
}
