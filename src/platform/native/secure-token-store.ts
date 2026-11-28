import { SecureStorage } from "@aparajita/capacitor-secure-storage";
import type { StoredSession, TokenStore } from "@/platform/ports/token-store";

const KEY = "session";

/**
 * Login guardado no Keystore (Android) ou Keychain (iOS). O acesso é assíncrono, então a sessão é
 * lida uma vez em `load()` e mantida em memória para `get()`.
 */
export class SecureTokenStore implements TokenStore {
  private session: StoredSession | null = null;

  async load(): Promise<void> {
    const stored = await SecureStorage.getItem(KEY);
    this.session = parse(stored);
  }

  get(): StoredSession | null {
    return this.session;
  }

  async save(session: StoredSession): Promise<void> {
    this.session = session;
    await SecureStorage.setItem(KEY, JSON.stringify(session));
  }

  async clear(): Promise<void> {
    this.session = null;
    await SecureStorage.removeItem(KEY);
  }
}

function parse(stored: string | null): StoredSession | null {
  if (!stored) return null;
  try {
    const value = JSON.parse(stored) as Partial<StoredSession>;
    return typeof value.accessToken === "string" ? { accessToken: value.accessToken, refreshToken: value.refreshToken ?? null } : null;
  } catch {
    return null;
  }
}
