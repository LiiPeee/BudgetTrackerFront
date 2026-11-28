import { Button } from "@/components/ui/button";
import { getAccessToken } from "@/lib/api";
import { isAppLockEnabled, setAppLockEnabled } from "@/lib/app-lock";
import { platform } from "@/platform";
import { logOut } from "@/services/auth";
import { Lock } from "lucide-react";
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

/** Ficar fora por menos que isso (compartilhar um arquivo, copiar um código) não bloqueia. */
export const RELOCK_AFTER_MS = 60_000;

const mustLock = () => isAppLockEnabled() && Boolean(getAccessToken());

/**
 * Com o bloqueio ligado, nada da conta aparece antes de a pessoa se identificar, ao abrir o app e
 * ao voltar depois de um tempo. Quem não conseguir sai da conta e entra de novo com a senha.
 */
export function LockGate({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const [locked, setLocked] = useState(mustLock);
  const hiddenSince = useRef<number | null>(null);

  const unlock = useCallback(async () => {
    if (await platform.biometrics.authenticate(t("unlockReason"))) setLocked(false);
  }, [t]);

  useEffect(() => {
    if (locked) void unlock();
  }, [locked, unlock]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        hiddenSince.current = Date.now();
        return;
      }
      const away = hiddenSince.current === null ? 0 : Date.now() - hiddenSince.current;
      hiddenSince.current = null;
      if (away >= RELOCK_AFTER_MS && mustLock()) setLocked(true);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const signInWithPassword = async () => {
    setAppLockEnabled(false);
    await logOut();
    setLocked(false);
  };

  if (!locked) return <>{children}</>;

  return (
    <main className="page-shell flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <Lock className="h-12 w-12 text-primary" />
      <h1 className="text-2xl font-bold text-foreground">{t("lockedTitle")}</h1>
      <Button className="w-full max-w-xs rounded-xl" onClick={() => void unlock()}>
        {t("unlock")}
      </Button>
      <Button variant="ghost" className="w-full max-w-xs rounded-xl" onClick={() => void signInWithPassword()}>
        {t("usePassword")}
      </Button>
    </main>
  );
}
