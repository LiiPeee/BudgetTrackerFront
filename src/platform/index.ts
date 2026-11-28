import type { AppInfo } from "@/platform/ports/app-info";
import type { Connectivity } from "@/platform/ports/connectivity";
import type { FileExporter } from "@/platform/ports/file-exporter";
import type { Reminders } from "@/platform/ports/reminders";
import type { TokenStore } from "@/platform/ports/token-store";
import { BrowserConnectivity } from "@/platform/web/browser-connectivity";
import { DownloadFileExporter } from "@/platform/web/download-file-exporter";
import { SessionStorageTokenStore } from "@/platform/web/session-storage-token-store";

/**
 * Adaptadores da plataforma em uso. O resto do app depende só das portas (src/platform/ports);
 * no app nativo, `setPlatformAdapters` troca os adaptadores antes da primeira tela.
 */
export const platform: { tokenStore: TokenStore; fileExporter: FileExporter; connectivity: Connectivity; appInfo: AppInfo; reminders: Reminders } = {
  tokenStore: new SessionStorageTokenStore(),
  fileExporter: new DownloadFileExporter(),
  connectivity: new BrowserConnectivity(),
  appInfo: { version: async () => null },
  // Na web não há notificação local agendada.
  reminders: { isAvailable: () => false, requestPermission: async () => false, replaceAll: async () => undefined },
};

export function setPlatformAdapters(adapters: Partial<typeof platform>): void {
  Object.assign(platform, adapters);
}
