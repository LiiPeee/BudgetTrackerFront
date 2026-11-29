import { SocialLogin } from "@capgo/capacitor-social-login";
import { NativeGoogleAuth } from "./native-google-auth";

vi.mock("@capgo/capacitor-social-login", () => ({
  SocialLogin: { initialize: vi.fn(async () => undefined), login: vi.fn(), logout: vi.fn(async () => undefined) },
}));

const login = vi.mocked(SocialLogin.login);

describe("Google nativo", () => {
  beforeEach(() => vi.clearAllMocks());

  it("sem client ID não se oferece", () => {
    expect(new NativeGoogleAuth("").hasNativeGoogle()).toBe(false);
    expect(new NativeGoogleAuth("web-id").hasNativeGoogle()).toBe(true);
  });

  it("devolve o ID token e não guarda a sessão do Google", async () => {
    login.mockResolvedValue({ provider: "google", result: { idToken: "token-do-google" } } as never);
    const auth = new NativeGoogleAuth("web-id");

    await expect(auth.signInWithGoogle()).resolves.toBe("token-do-google");
    await auth.signInWithGoogle();

    expect(SocialLogin.initialize).toHaveBeenCalledTimes(1);
    expect(SocialLogin.initialize).toHaveBeenCalledWith({ google: { webClientId: "web-id", mode: "online" } });
    expect(SocialLogin.logout).toHaveBeenCalledWith({ provider: "google" });
  });

  it("desistir não é erro", async () => {
    login.mockRejectedValue(Object.assign(new Error("cancelled"), { code: "USER_CANCELLED" }));
    await expect(new NativeGoogleAuth("web-id").signInWithGoogle()).resolves.toBeNull();
  });

  it("outras falhas chegam à tela", async () => {
    login.mockRejectedValue(new Error("no credentials"));
    await expect(new NativeGoogleAuth("web-id").signInWithGoogle()).rejects.toThrow("no credentials");
  });
});
