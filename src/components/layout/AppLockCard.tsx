import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { isAppLockEnabled, setAppLockEnabled } from "@/lib/app-lock";
import { platform } from "@/platform";
import { Fingerprint } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

/** Liga o bloqueio por biometria. Só aparece em aparelhos que conseguem identificar a pessoa. */
export function AppLockCard() {
  const { t } = useTranslation("account");
  const [available, setAvailable] = useState(false);
  const [enabled, setEnabled] = useState(isAppLockEnabled);

  useEffect(() => {
    void platform.biometrics.isAvailable().then(setAvailable);
  }, []);

  if (!available) return null;

  const change = async (next: boolean) => {
    // Quem liga ou desliga precisa se identificar: um aparelho emprestado não tira o bloqueio.
    if (!(await platform.biometrics.authenticate(t("lockConfirm")))) return;
    setAppLockEnabled(next);
    setEnabled(next);
  };

  return (
    <Card className="surface-card rounded-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Fingerprint className="h-5 w-5" />
          {t("lockTitle")}
        </CardTitle>
        <CardDescription>{t("lockDescription")}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex min-h-11 items-center justify-between gap-4">
          <Label htmlFor="app-lock">{t("lockSwitch")}</Label>
          <Switch id="app-lock" checked={enabled} onCheckedChange={(next) => void change(next)} />
        </div>
      </CardContent>
    </Card>
  );
}
