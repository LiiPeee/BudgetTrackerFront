import { type ConnectionStatus, Network } from "@capacitor/network";
import type { Connectivity } from "@/platform/ports/connectivity";

/**
 * Estado da rede pelo sistema do aparelho. Só conta como sem conexão quando não há rede nenhuma:
 * o Android marca como "não conectado" um Wi-Fi ou VPN que não passou no teste de internet dele,
 * mesmo que o nosso servidor responda, e o app pararia de buscar os dados.
 */
export class NetworkConnectivity implements Connectivity {
  private online = true;
  private readonly listeners = new Set<(online: boolean) => void>();

  constructor() {
    void Network.getStatus().then((status) => this.update(status));
    void Network.addListener("networkStatusChange", (status) => this.update(status));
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

  private update({ connectionType }: ConnectionStatus): void {
    const online = connectionType !== "none";
    if (online === this.online) return;
    this.online = online;
    this.listeners.forEach((listener) => listener(online));
  }
}
