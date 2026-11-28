export interface StoredSession {
  accessToken: string;
  refreshToken: string | null;
}

/**
 * Onde o login fica guardado. No navegador, sessionStorage; no celular, o armazenamento seguro
 * do sistema (assíncrono). Por isso `load()` roda antes da primeira tela e `get()` é síncrono.
 */
export interface TokenStore {
  load(): Promise<void>;
  get(): StoredSession | null;
  save(session: StoredSession): Promise<void>;
  clear(): Promise<void>;
}
