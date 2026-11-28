/** Esconde o conteúdo do app na troca de aplicativos e em capturas de tela. */
export interface ScreenPrivacy {
  setHidden(hidden: boolean): Promise<void>;
}
