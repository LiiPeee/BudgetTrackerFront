/**
 * Fonte única dos tokens de autenticação para o resto do app. Onde eles ficam guardados depende da
 * plataforma (src/platform): sessionStorage no navegador, armazenamento seguro no celular.
 *
 * O refreshToken é guardado para o refresh reativo: ao receber 401, o front chama
 * POST /Auth/RefreshToken com o accessToken (mesmo expirado) no header e o refreshToken no corpo,
 * recebendo um novo par (o backend faz rotação do token).
 */
import type { AuthResponse } from "@/helper/auth";
import { queryClient } from "@/lib/query-client";
import { platform } from "@/platform";

/** Lê a sessão guardada. Chamado uma vez, antes da primeira tela. */
export function loadSession(): Promise<void> {
  return platform.tokenStore.load();
}

export function getAccessToken(): string | null {
  return platform.tokenStore.get()?.accessToken ?? null;
}

export function getRefreshToken(): string | null {
  return platform.tokenStore.get()?.refreshToken ?? null;
}

export function setSession(auth: AuthResponse): void {
  void platform.tokenStore.save({ accessToken: auth.accessToken, refreshToken: auth.refreshToken ?? null });
}

export function clearAuth(): void {
  queryClient.clear();
  // Os lembretes são desta conta: quem entrar depois não pode recebê-los.
  void platform.reminders.replaceAll([]).catch(() => undefined);
  void platform.tokenStore.clear();
}
