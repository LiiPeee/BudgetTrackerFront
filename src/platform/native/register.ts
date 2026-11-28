import { App } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import { setPlatformAdapters } from "@/platform";
import { syncSystemBarsWithTheme } from "@/platform/native/system-bars";
import { CapacitorAppInfo } from "@/platform/native/capacitor-app-info";
import { NetworkConnectivity } from "@/platform/native/network-connectivity";
import { SecureTokenStore } from "@/platform/native/secure-token-store";
import { ShareFileExporter } from "@/platform/native/share-file-exporter";

/** No app (Android/iOS), troca os adaptadores do navegador pelos nativos. No navegador, nada muda. */
export function registerNativeAdapters(): void {
  if (!Capacitor.isNativePlatform()) return;

  setPlatformAdapters({
    tokenStore: new SecureTokenStore(),
    fileExporter: new ShareFileExporter(),
    connectivity: new NetworkConnectivity(),
    appInfo: new CapacitorAppInfo(),
  });

  syncSystemBarsWithTheme();

  // Botão voltar do Android: volta uma tela; na primeira, fecha o app.
  void App.addListener("backButton", ({ canGoBack }) => {
    if (canGoBack) window.history.back();
    else void App.exitApp();
  });
}
