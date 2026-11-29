import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuthForm } from "@/hooks/auth/use-auth-form";
import { LogOut } from "lucide-react";
import { useTranslation } from "react-i18next";

/** Idioma, tema e saída. */
export function PreferencesCard() {
  const { t } = useTranslation();
  const { handleLogOut, isLoading } = useAuthForm();

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("preferences")}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-2">
          <LanguageSwitcher className="min-w-0 flex-1 justify-start gap-2" />
          <ThemeToggle className="shrink-0 border border-input" />
        </div>
        <Button variant="outline" className="w-full gap-2" onClick={() => void handleLogOut()} disabled={isLoading}>
          <LogOut className="h-4 w-4" />
          {isLoading ? t("loggingOut") : t("logout")}
        </Button>
      </CardContent>
    </Card>
  );
}
