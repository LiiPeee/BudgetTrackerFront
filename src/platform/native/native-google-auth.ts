import { SocialLogin } from "@capgo/capacitor-social-login";
import type { ExternalAuth } from "@/platform/ports/external-auth";

/**
 * Google pelo seletor de contas do Android. Usa o client ID **da Web**, que é o público do ID token
 * que a API já valida; o client ID Android (com a SHA-1 da assinatura) só autoriza o app no Google.
 */
export class NativeGoogleAuth implements ExternalAuth {
  private ready: Promise<void> | null = null;

  constructor(private readonly webClientId: string | undefined) {}

  hasNativeGoogle(): boolean {
    return Boolean(this.webClientId);
  }

  async signInWithGoogle(): Promise<string | null> {
    this.ready ??= SocialLogin.initialize({ google: { webClientId: this.webClientId, mode: "online" } });
    await this.ready;

    try {
      const { result } = await SocialLogin.login({ provider: "google", options: {} });
      const idToken = "idToken" in result ? result.idToken : null;
      // A sessão que vale é a da nossa API; sem guardar a do Google, a próxima vez deixa escolher a conta.
      await SocialLogin.logout({ provider: "google" }).catch(() => undefined);
      if (!idToken) throw new Error("Google did not return an id token");
      return idToken;
    } catch (error) {
      if ((error as { code?: string }).code === "USER_CANCELLED") return null;
      throw error;
    }
  }
}
