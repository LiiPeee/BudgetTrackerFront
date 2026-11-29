import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { areRemindersEnabled, setRemindersEnabled } from "@/lib/reminder-sync";
import { platform } from "@/platform";
import { Bell } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

/** Liga os lembretes de vencimento. A permissão é pedida aqui, na hora de usar. */
export function RemindersCard() {
  const { t } = useTranslation("account");
  const [enabled, setEnabled] = useState(areRemindersEnabled);
  const [denied, setDenied] = useState(false);

  if (!platform.reminders.isAvailable()) return null;

  const change = async (next: boolean) => {
    setDenied(false);
    // A agenda pode falhar sem rede; a escolha fica guardada e a próxima sincronização agenda.
    const accepted = await setRemindersEnabled(next).catch(() => true);
    if (accepted) setEnabled(next);
    else setDenied(true);
  };

  return (
    <Card className="surface-card rounded-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5" />
          {t("remindersTitle")}
        </CardTitle>
        <CardDescription>{t("remindersDescription")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex min-h-11 items-center justify-between gap-4">
          <Label htmlFor="due-reminders">{t("remindersSwitch")}</Label>
          <Switch id="due-reminders" checked={enabled} onCheckedChange={(next) => void change(next)} />
        </div>
        {denied ? (
          <p role="alert" className="text-sm text-destructive">
            {t("remindersDenied")}
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
