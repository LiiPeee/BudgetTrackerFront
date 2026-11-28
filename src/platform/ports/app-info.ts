export interface AppInfo {
  /** Versão instalada do app, ou null na web, que está sempre atualizada. */
  version(): Promise<string | null>;
}
