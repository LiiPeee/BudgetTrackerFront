import { App } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import { setPlatformAdapters } from "@/platform";
import { markAsInstalledApp } from "@/platform/native/app-chrome";
import { listenForAppLinks } from "@/platform/native/app-links";
import { handleBackButton } from "@/platform/native/back-button";
import { keepListsOpenWhenKeyboardCloses } from "@/platform/native/keyboard-resize";
import { syncSystemBarsWithTheme } from "@/platform/native/system-bars";
import { DeviceBiometrics } from "@/platform/native/device-biometrics";
import { NativeScreenPrivacy } from "@/platform/native/native-screen-privacy";
import { LocalReminders } from "@/platform/native/local-reminders";
import { NativeGoogleAuth } from "@/platform/native/native-google-auth";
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
    externalAuth: new NativeGoogleAuth(import.meta.env.VITE_CLIENT_ID as string | undefined),
    biometrics: new DeviceBiometrics(),
    screenPrivacy: new NativeScreenPrivacy(),
    reminders: new LocalReminders(),
  });

  markAsInstalledApp();
  syncSystemBarsWithTheme();
  keepListsOpenWhenKeyboardCloses();
  listenForAppLinks(import.meta.env.VITE_APP_LINK_HOST as string | undefined);

  void App.addListener("backButton", ({ canGoBack }) => handleBackButton(canGoBack, () => void App.exitApp()));
}
