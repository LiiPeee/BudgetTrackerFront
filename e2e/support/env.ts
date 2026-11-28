// Endereços do ambiente e2e. "localhost", não 127.0.0.1: a CSP do index.html só libera
// http://localhost:* para a API.
export const WEB_PORT = process.env.E2E_WEB_PORT ?? "4173";
export const API_PORT = process.env.E2E_API_PORT ?? "5080";
export const FAKE_PORT = process.env.E2E_FAKE_PORT ?? "4011";

export const WEB_URL = `http://localhost:${WEB_PORT}`;
export const API_URL = `http://localhost:${API_PORT}/api`;
export const FAKE_URL = `http://localhost:${FAKE_PORT}`;

/** Preço que o servidor falso devolve para qualquer ticker com cotação. */
export const QUOTE_PRICE = 30;
