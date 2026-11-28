import { ApiError, fetchWithTimeout, READ_TIMEOUT_MS, TimeoutError, WRITE_TIMEOUT_MS } from "./http";

/** Servidor que nunca responde: só o cancelamento encerra o pedido. */
const hanging = (_url: string, init: RequestInit) =>
  new Promise<Response>((_resolve, reject) => {
    init.signal?.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError")));
  });

describe("fetchWithTimeout", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("leitura desiste depois de 20 s", async () => {
    vi.stubGlobal("fetch", hanging);
    const pending = expect(fetchWithTimeout("/x")).rejects.toThrow(TimeoutError);
    await vi.advanceTimersByTimeAsync(READ_TIMEOUT_MS);
    await pending;
  });

  it("gravação espera mais e pede para conferir antes de reenviar", async () => {
    vi.stubGlobal("fetch", hanging);
    let message = "";
    const pending = fetchWithTimeout("/x", { method: "POST" }).catch((error: Error) => {
      message = error.message;
    });

    await vi.advanceTimersByTimeAsync(READ_TIMEOUT_MS);
    expect(message).toBe("");

    await vi.advanceTimersByTimeAsync(WRITE_TIMEOUT_MS - READ_TIMEOUT_MS);
    await pending;
    expect(message).toMatch(/confira/i);
  });

  it("servidor inalcançável vira uma mensagem traduzida", async () => {
    vi.stubGlobal("fetch", () => Promise.reject(new TypeError("Failed to fetch")));
    await expect(fetchWithTimeout("/x")).rejects.toThrow(ApiError);
  });

  it("resposta normal passa direto", async () => {
    const response = new Response("ok");
    vi.stubGlobal("fetch", async () => response);
    await expect(fetchWithTimeout("/x")).resolves.toBe(response);
  });
});
