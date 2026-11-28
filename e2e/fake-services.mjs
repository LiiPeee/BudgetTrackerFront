// Servidor falso dos serviços de terceiros usados pela API nos testes e2e. Sem dependências.
//
//   POST /v3/smtp/email                       Brevo: guarda o e-mail enviado
//   GET  /emails?to=<endereço>                e-mails recebidos por um endereço (mais antigo primeiro)
//   GET  /brapi/quote/<ticker>                BrApi: cotação fixa; tickers que começam com "SEM" não têm cotação
//   GET  /bacen/dados/serie/bcdata.sgs.12/dados?dataInicial=dd/MM/yyyy&dataFinal=dd/MM/yyyy
//                                             Bacen: CDI diário fixo para cada dia útil do intervalo
//   GET  /health
//
// Porta: E2E_FAKE_PORT (padrão 4011).
import { createServer } from "node:http";

const port = Number(process.env.E2E_FAKE_PORT ?? 4011);

export const QUOTE_PRICE = 30;
export const CDI_DAILY_RATE = "0,055131";

/** @type {Map<string, Array<{ to: string; subject: string; html: string; code: string | null; link: string | null; verifyId: string | null; sentAt: string }>>} */
const inboxes = new Map();

function send(response, status, body) {
  const payload = body === undefined ? "" : JSON.stringify(body);
  response.writeHead(status, { "Content-Type": "application/json" });
  response.end(payload);
}

async function readJson(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
}

// O código de 6 dígitos fica sozinho num elemento; cores como #111827 não podem ser confundidas com ele.
function extractCode(html) {
  return />\s*(\d{6})\s*</.exec(html)?.[1] ?? null;
}

// Link do botão "Verificar minha conta": {FrontEndUrl}/verify-email/{id}.
function extractLink(html) {
  return /href=['"]([^'"]+)['"]/.exec(html)?.[1] ?? null;
}

function extractVerifyId(link) {
  const match = /\/verify-email\/([^/?#]+)/.exec(link ?? "");
  return match ? decodeURIComponent(match[1]) : null;
}

function parseBrDate(value) {
  const [day, month, year] = value.split("/").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

function formatBrDate(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(date.getUTCDate())}/${pad(date.getUTCMonth() + 1)}/${date.getUTCFullYear()}`;
}

function cdiSeries(from, to) {
  const series = [];
  for (let day = parseBrDate(from); day <= parseBrDate(to) && series.length < 1000; day.setUTCDate(day.getUTCDate() + 1)) {
    const weekday = day.getUTCDay();
    if (weekday !== 0 && weekday !== 6) series.push({ data: formatBrDate(day), valor: CDI_DAILY_RATE });
  }
  return series;
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url ?? "/", `http://localhost:${port}`);

  try {
    if (request.method === "GET" && url.pathname === "/health") return send(response, 200, { ok: true });

    if (request.method === "POST" && url.pathname === "/v3/smtp/email") {
      const body = await readJson(request);
      const html = String(body.htmlContent ?? "");
      for (const { email } of body.to ?? []) {
        const to = String(email).toLowerCase();
        const link = extractLink(html);
        const message = { to, subject: String(body.subject ?? ""), html, code: extractCode(html), link, verifyId: extractVerifyId(link), sentAt: new Date().toISOString() };
        inboxes.set(to, [...(inboxes.get(to) ?? []), message]);
      }
      return send(response, 201, { messageId: `<fake-${Date.now()}@e2e>` });
    }

    if (request.method === "GET" && url.pathname === "/emails") {
      const to = (url.searchParams.get("to") ?? "").toLowerCase();
      return send(response, 200, inboxes.get(to) ?? []);
    }

    const quote = /^\/brapi\/quote\/([^/]+)$/.exec(url.pathname);
    if (request.method === "GET" && quote) {
      const ticker = decodeURIComponent(quote[1]).toUpperCase();
      if (ticker.startsWith("SEM")) return send(response, 404, { error: true, message: `ticker ${ticker} not found` });
      return send(response, 200, { results: [{ symbol: ticker, regularMarketPrice: QUOTE_PRICE, currency: "BRL" }] });
    }

    if (request.method === "GET" && url.pathname === "/bacen/dados/serie/bcdata.sgs.12/dados") {
      const from = url.searchParams.get("dataInicial");
      const to = url.searchParams.get("dataFinal");
      if (!from || !to) return send(response, 400, { error: "dataInicial e dataFinal são obrigatórios" });
      return send(response, 200, cdiSeries(from, to));
    }

    send(response, 404, { error: `no fake for ${request.method} ${url.pathname}` });
  } catch (error) {
    send(response, 500, { error: String(error) });
  }
});

server.listen(port, "localhost", () => console.log(`fake services on http://localhost:${port}`));
