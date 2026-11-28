import { App } from "@capacitor/app";
import type { AppInfo } from "@/platform/ports/app-info";

export class CapacitorAppInfo implements AppInfo {
  async version(): Promise<string | null> {
    return (await App.getInfo()).version;
  }
}
