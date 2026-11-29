/**
 * No Android o formulário abre com o teclado. Tocar numa lista tira o foco do campo, o teclado
 * fecha, a tela muda de altura e a biblioteca das listas (Radix) fecha a que acabou de abrir.
 * Aqui, com uma lista aberta, uma mudança só de altura não chega a ela. Girar o aparelho muda a
 * largura e segue normalmente.
 */
export function keepListsOpenWhenKeyboardCloses(): () => void {
  let width = window.innerWidth;

  const onResize = (event: Event) => {
    const heightOnly = window.innerWidth === width;
    width = window.innerWidth;
    if (heightOnly && document.querySelector('[role="listbox"]')) event.stopImmediatePropagation();
  };

  // Na fase de captura roda antes dos ouvintes comuns, seja qual for a ordem de registro.
  window.addEventListener("resize", onResize, true);
  return () => window.removeEventListener("resize", onResize, true);
}
