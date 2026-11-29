import { registerPlugin, SystemBars, SystemBarsStyle } from "@capacitor/core";

// Plugin próprio (android/.../WindowBackgroundPlugin.java).
const WindowBackground = registerPlugin<{ set(options: { color: string }): Promise<void> }>("WindowBackground");

// A cor do cabeçalho em cada tema (--card em index.css).
const BAR_COLOR = { light: "#FFFFFF", dark: "#181B21" };

/**
 * As barras do sistema acompanham o tema do app, que pode ser diferente do tema do aparelho: os
 * ícones (senão ficam brancos sobre fundo claro) e o fundo atrás deles.
 */
export function syncSystemBarsWithTheme(root: HTMLElement = document.documentElement): MutationObserver {
  const apply = () => {
    const dark = root.classList.contains("dark");
    // Style.Dark = conteúdo claro, para fundo escuro.
    void SystemBars.setStyle({ style: dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light });
    void WindowBackground.set({ color: dark ? BAR_COLOR.dark : BAR_COLOR.light }).catch(() => undefined);
  };

  apply();
  const observer = new MutationObserver(apply);
  observer.observe(root, { attributes: true, attributeFilter: ["class"] });
  return observer;
}
