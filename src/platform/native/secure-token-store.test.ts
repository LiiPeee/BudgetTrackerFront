import { describeTokenStoreContract } from "@/platform/ports/token-store.contract";
import { SecureTokenStore } from "@/platform/native/secure-token-store";

// O armazenamento seguro do aparelho (Keystore/Keychain), simulado em memória.
const device = new Map<string, string>();

vi.mock("@aparajita/capacitor-secure-storage", () => ({
  SecureStorage: {
    getItem: vi.fn(async (key: string) => device.get(key) ?? null),
    setItem: vi.fn(async (key: string, value: string) => void device.set(key, value)),
    removeItem: vi.fn(async (key: string) => void device.delete(key)),
  },
}));

describeTokenStoreContract("armazenamento seguro do aparelho", () => new SecureTokenStore(), () => device.clear());

describe("SecureTokenStore", () => {
  beforeEach(() => device.clear());

  it("guarda os tokens só no armazenamento seguro, nunca no do navegador", async () => {
    sessionStorage.clear();
    localStorage.clear();

    await new SecureTokenStore().save({ accessToken: "token-de-acesso", refreshToken: "token-de-renovacao" });

    const browser = [sessionStorage, localStorage].flatMap((storage) => Object.values({ ...storage })).join();
    expect([...device.values()].join()).toContain("token-de-renovacao");
    expect(browser).not.toContain("token-de");
  });

  it("um conteúdo corrompido vale como sem sessão", async () => {
    device.set("session", "{não é json");
    const store = new SecureTokenStore();

    await store.load();

    expect(store.get()).toBeNull();
  });
});
