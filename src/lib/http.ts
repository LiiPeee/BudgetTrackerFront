import i18n from "@/i18n";

/** Leituras desistem cedo, para a tela oferecer "tentar de novo". */
export const READ_TIMEOUT_MS = 20_000;
/**
 * Gravações esperam mais: o servidor pode estar acordando, e desistir de um envio que chegou
 * levaria o usuário a repetir e duplicar o lançamento.
 */
export const WRITE_TIMEOUT_MS = 60_000;

/** Erro cuja mensagem já é específica e está no idioma da tela. */
export class ApiError extends Error {}
export class TimeoutError extends ApiError {}

export async function fetchWithTimeout(url: string, init: RequestInit = {}): Promise<Response> {
  const isRead = (init.method ?? "GET") === "GET";
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), isRead ? READ_TIMEOUT_MS : WRITE_TIMEOUT_MS);

  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch (error) {
    if (controller.signal.aborted) {
      throw new TimeoutError(i18n.t(isRead ? "errors:serverSlow" : "errors:serverSlowWrite"));
    }
    // fetch rejeita com TypeError quando não alcança o servidor.
    if (error instanceof TypeError) throw new ApiError(i18n.t("errors:noConnection"));
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
