import { isOlderVersion } from "@/lib/version";
import { platform } from "@/platform";
import { getAppConfig } from "@/services/app-config";
import { Download } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

async function needsUpdate(): Promise<boolean> {
  const version = await platform.appInfo.version();
  if (!version) return false;
  const { minimumAppVersion } = await getAppConfig();
  return isOlderVersion(version, minimumAppVersion);
}

/**
 * Bloqueia o app quando a versão instalada é anterior à mínima que a API aceita. Se a consulta
 * falhar (sem rede, servidor fora), o app segue funcionando.
 */
export function UpdateGate({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    let active = true;
    needsUpdate()
      .then((value) => {
        if (active) setBlocked(value);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  if (!blocked) return <>{children}</>;

  return (
    <main className="page-shell flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <Download className="h-12 w-12 text-primary" />
      <h1 className="text-2xl font-bold text-foreground">{t("updateTitle")}</h1>
      <p className="max-w-sm text-muted-foreground">{t("updateDescription")}</p>
    </main>
  );
}
