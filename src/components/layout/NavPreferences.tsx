import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { Button } from "@/components/ui/button";
import { useAuthForm } from "@/hooks/auth/use-auth-form";
import { LogOut } from "lucide-react";
import { useTranslation } from "react-i18next";

/** Idioma, tema e saída: ficam no rodapé da navegação, longe do conteúdo do dia a dia. */
export function NavPreferences({ onLogOut }: { onLogOut?: () => void }) {
  const { t } = useTranslation();
  const { handleLogOut, isLoading } = useAuthForm();

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <LanguageSwitcher className="min-w-0 flex-1 justify-start gap-2" />
        <ThemeToggle className="shrink-0 border border-input" />
      </div>
      <Button
        variant="outline"
        className="w-full gap-2"
        onClick={() => {
          onLogOut?.();
          void handleLogOut();
        }}
        disabled={isLoading}
      >
        <LogOut className="h-4 w-4" />
        {isLoading ? t("loggingOut") : t("logout")}
      </Button>
    </div>
  );
}
