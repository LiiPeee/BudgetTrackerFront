/** Login por um provedor usando o próprio aparelho. Na web, o botão do Google cuida disso. */
export interface ExternalAuth {
  hasNativeGoogle(): boolean;
  /** ID token do Google para a API validar, ou null se a pessoa desistiu. */
  signInWithGoogle(): Promise<string | null>;
}
