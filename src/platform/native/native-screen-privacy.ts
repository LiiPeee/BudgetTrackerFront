import { PrivacyScreen } from "@capacitor/privacy-screen";
import type { ScreenPrivacy } from "@/platform/ports/screen-privacy";

export class NativeScreenPrivacy implements ScreenPrivacy {
  async setHidden(hidden: boolean): Promise<void> {
    if (hidden) await PrivacyScreen.enable();
    else await PrivacyScreen.disable();
  }
}
