import { describeTokenStoreContract } from "@/platform/ports/token-store.contract";
import { SessionStorageTokenStore } from "@/platform/web/session-storage-token-store";

describeTokenStoreContract("sessionStorage do navegador", () => new SessionStorageTokenStore(), () => {
  sessionStorage.clear();
  localStorage.clear();
});

describe("SessionStorageTokenStore", () => {
  beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
  });

  // Versões antigas guardavam tokens no localStorage, que não some ao fechar o navegador.
  it("apaga as chaves antigas ao sair", async () => {
    localStorage.setItem("accessToken", "old");
    localStorage.setItem("auth", "old");
    sessionStorage.setItem("user", "old");

    await new SessionStorageTokenStore().clear();

    expect([localStorage.getItem("accessToken"), localStorage.getItem("auth"), sessionStorage.getItem("user")]).toEqual([null, null, null]);
  });

  it("lê as mesmas chaves que a versão atual grava", async () => {
    sessionStorage.setItem("accessToken", "a");
    sessionStorage.setItem("refreshToken", "r");

    expect(new SessionStorageTokenStore().get()).toEqual({ accessToken: "a", refreshToken: "r" });
  });
});
