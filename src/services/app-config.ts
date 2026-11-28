import { getJson } from "@/lib/api";

export type AppConfig = { minimumAppVersion: string };

export function getAppConfig(): Promise<AppConfig> {
  return getJson<AppConfig>("/AppConfig");
}
