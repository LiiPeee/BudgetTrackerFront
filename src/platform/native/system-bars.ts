import { SystemBars, SystemBarsStyle } from "@capacitor/core";

/**
 * Os ícones da barra de status acompanham o tema do app, que pode ser diferente do tema do
 * aparelho (senão ficam brancos sobre fundo claro).
 */
export function syncSystemBarsWithTheme(root: HTMLElement = document.documentElement): MutationObserver {
  const apply = () => {
    // Style.Dark = conteúdo claro, para fundo escuro.
    const style = root.classList.contains("dark") ? SystemBarsStyle.Dark : SystemBarsStyle.Light;
    void SystemBars.setStyle({ style });
  };

  apply();
  const observer = new MutationObserver(apply);
  observer.observe(root, { attributes: true, attributeFilter: ["class"] });
  return observer;
}
