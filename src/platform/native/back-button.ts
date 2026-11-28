// Diálogos, menu lateral e listas abertas (Radix) marcam data-state="open".
const OPEN_OVERLAY = '[role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"], [role="listbox"]';

/**
 * Botão voltar do Android: primeiro fecha o que estiver aberto por cima (como a tecla Esc, uma
 * camada por vez), depois volta uma tela e, na primeira, sai do app.
 */
export function handleBackButton(canGoBack: boolean, exit: () => void): void {
  if (document.querySelector(OPEN_OVERLAY)) {
    const target = document.activeElement ?? document.body;
    target.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    return;
  }

  if (canGoBack) window.history.back();
  else exit();
}
