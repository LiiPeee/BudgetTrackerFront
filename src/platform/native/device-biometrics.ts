import { BiometricAuth } from "@aparajita/capacitor-biometric-auth";
import type { Biometrics } from "@/platform/ports/biometrics";

/** Digital ou rosto; se falhar, o próprio sistema oferece o PIN ou padrão do aparelho. */
export class DeviceBiometrics implements Biometrics {
  async isAvailable(): Promise<boolean> {
    const result = await BiometricAuth.checkBiometry();
    return result.isAvailable;
  }

  async authenticate(reason: string): Promise<boolean> {
    try {
      await BiometricAuth.authenticate({ reason, androidTitle: reason, allowDeviceCredential: true });
      return true;
    } catch {
      return false;
    }
  }
}
