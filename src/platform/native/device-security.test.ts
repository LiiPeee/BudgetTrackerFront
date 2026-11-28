import { BiometricAuth } from "@aparajita/capacitor-biometric-auth";
import { PrivacyScreen } from "@capacitor/privacy-screen";
import { DeviceBiometrics } from "./device-biometrics";
import { NativeScreenPrivacy } from "./native-screen-privacy";

vi.mock("@aparajita/capacitor-biometric-auth", () => ({
  BiometricAuth: { checkBiometry: vi.fn(async () => ({ isAvailable: true })), authenticate: vi.fn(async () => undefined) },
}));
vi.mock("@capacitor/privacy-screen", () => ({ PrivacyScreen: { enable: vi.fn(), disable: vi.fn() } }));

describe("biometria", () => {
  beforeEach(() => vi.clearAllMocks());

  it("confirma e aceita o bloqueio do aparelho como alternativa", async () => {
    await expect(new DeviceBiometrics().authenticate("Desbloquear")).resolves.toBe(true);
    expect(BiometricAuth.authenticate).toHaveBeenCalledWith(expect.objectContaining({ allowDeviceCredential: true }));
  });

  it("cancelar ou falhar não é exceção, é um não", async () => {
    vi.mocked(BiometricAuth.authenticate).mockRejectedValueOnce(new Error("userCancel"));
    await expect(new DeviceBiometrics().authenticate("Desbloquear")).resolves.toBe(false);
  });
});

describe("privacidade de tela", () => {
  beforeEach(() => vi.clearAllMocks());

  it("liga e desliga conforme o pedido", async () => {
    const privacy = new NativeScreenPrivacy();

    await privacy.setHidden(true);
    expect(PrivacyScreen.enable).toHaveBeenCalledTimes(1);

    await privacy.setHidden(false);
    expect(PrivacyScreen.disable).toHaveBeenCalledTimes(1);
  });
});
