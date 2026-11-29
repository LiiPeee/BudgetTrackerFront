/** Marca o documento como app instalado, para o CSS tirar o que só faz sentido em um site. */
export function markAsInstalledApp(): void {
  document.documentElement.classList.add("native-app");
}
