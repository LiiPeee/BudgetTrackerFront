import type { TokenStore } from "@/platform/ports/token-store";

/**
 * Comportamento que todo adaptador de TokenStore (navegador, celular) precisa ter.
 * `create` devolve uma instância nova sobre o mesmo armazenamento, como ao reabrir o app.
 */
export function describeTokenStoreContract(name: string, create: () => TokenStore, reset: () => Promise<void> | void) {
  describe(`TokenStore: ${name}`, () => {
    beforeEach(async () => {
      await reset();
    });

    it("começa vazio", async () => {
      const store = create();
      await store.load();

      expect(store.get()).toBeNull();
    });

    it("guarda e devolve o par de tokens", async () => {
      const store = create();
      await store.load();

      await store.save({ accessToken: "access", refreshToken: "refresh" });

      expect(store.get()).toEqual({ accessToken: "access", refreshToken: "refresh" });
    });

    it("mantém a sessão ao reabrir", async () => {
      await create().save({ accessToken: "access", refreshToken: "refresh" });

      const reopened = create();
      await reopened.load();

      expect(reopened.get()).toEqual({ accessToken: "access", refreshToken: "refresh" });
    });

    it("aceita sessão sem token de renovação", async () => {
      const store = create();
      await store.save({ accessToken: "access", refreshToken: null });

      expect(store.get()).toEqual({ accessToken: "access", refreshToken: null });
    });

    it("apaga tudo ao sair, inclusive para quem reabrir", async () => {
      const store = create();
      await store.save({ accessToken: "access", refreshToken: "refresh" });

      await store.clear();
      const reopened = create();
      await reopened.load();

      expect(store.get()).toBeNull();
      expect(reopened.get()).toBeNull();
    });
  });
}
