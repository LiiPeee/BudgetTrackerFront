import type { StoredSession, TokenStore } from "@/platform/ports/token-store";

const ACCESS_TOKEN_KEY = "accessToken";
const REFRESH_TOKEN_KEY = "refreshToken";

// Chaves de versões antigas, que guardavam tokens no localStorage e o usuário no sessionStorage.
const LEGACY_LOCALSTORAGE_KEYS = ["accessToken", "refreshToken", "user", "auth"] as const;
const LEGACY_SESSIONSTORAGE_KEYS = ["user"] as const;

/**
 * sessionStorage sobrevive ao recarregar a página, mas some ao fechar a aba: a sessão não fica
 * guardada indefinidamente como no localStorage. Nenhuma opção só no navegador é imune a XSS.
 */
export class SessionStorageTokenStore implements TokenStore {
  async load(): Promise<void> {
    // sessionStorage é síncrono: get() já lê direto dele.
  }

  get(): StoredSession | null {
    const accessToken = sessionStorage.getItem(ACCESS_TOKEN_KEY);
    return accessToken == null ? null : { accessToken, refreshToken: sessionStorage.getItem(REFRESH_TOKEN_KEY) };
  }

  async save(session: StoredSession): Promise<void> {
    sessionStorage.setItem(ACCESS_TOKEN_KEY, session.accessToken);
    if (session.refreshToken == null) sessionStorage.removeItem(REFRESH_TOKEN_KEY);
    else sessionStorage.setItem(REFRESH_TOKEN_KEY, session.refreshToken);
  }

  async clear(): Promise<void> {
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    sessionStorage.removeItem(REFRESH_TOKEN_KEY);
    for (const key of LEGACY_SESSIONSTORAGE_KEYS) sessionStorage.removeItem(key);
    for (const key of LEGACY_LOCALSTORAGE_KEYS) localStorage.removeItem(key);
  }
}
