// Regra pura: quais links vindos de fora o app abre. Tudo o que não está na lista é ignorado.

// O id é o que a API põe no e-mail: base64 seguro para URL.
const ALLOWED_PATHS = [/^\/verify-email\/[A-Za-z0-9_-]{16,256}$/];

/** O caminho a abrir dentro do app, ou null se o link não for confiável. */
export function appLinkPath(url: string, host: string | undefined): string | null {
  if (!host) return null;

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:" || parsed.host !== host || parsed.username || parsed.password) return null;
  return ALLOWED_PATHS.some((pattern) => pattern.test(parsed.pathname)) ? parsed.pathname : null;
}
