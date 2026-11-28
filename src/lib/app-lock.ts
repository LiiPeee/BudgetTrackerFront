// Preferência deste aparelho (não da conta): pedir a identidade para abrir o app.
const KEY = "appLock";

export const isAppLockEnabled = (): boolean => localStorage.getItem(KEY) === "true";

export function setAppLockEnabled(enabled: boolean): void {
  if (enabled) localStorage.setItem(KEY, "true");
  else localStorage.removeItem(KEY);
}
