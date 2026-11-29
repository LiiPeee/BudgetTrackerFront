import { App } from "@capacitor/app";
import { appLinkPath } from "@/domain/app-link";

/** Leva o roteador até o caminho, sem recarregar o app. */
function goTo(path: string): void {
  window.history.pushState(null, "", path);
  window.dispatchEvent(new PopStateEvent("popstate"));
}

/** Links do nosso site (o do e-mail de confirmação) abrem a tela correspondente no app. */
export function listenForAppLinks(host: string | undefined): void {
  const follow = (url: string | undefined) => {
    const path = url ? appLinkPath(url, host) : null;
    if (path) goTo(path);
  };

  // App já aberto, e app aberto pelo próprio link.
  void App.addListener("appUrlOpen", ({ url }) => follow(url));
  void App.getLaunchUrl().then((launch) => follow(launch?.url));
}
