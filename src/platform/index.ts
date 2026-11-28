import type { TokenStore } from "@/platform/ports/token-store";
import { SessionStorageTokenStore } from "@/platform/web/session-storage-token-store";

/**
 * Adaptadores da plataforma em uso. O resto do app depende só das portas (src/platform/ports);
 * no app nativo, `useNativePlatform` troca os adaptadores antes da primeira tela.
 */
export const platform: { tokenStore: TokenStore } = {
  tokenStore: new SessionStorageTokenStore(),
};

export function useNativePlatform(adapters: Partial<typeof platform>): void {
  Object.assign(platform, adapters);
}
