import { Button } from "@/components/ui/button";
import { cn } from "@/helper/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";

type MonthNavigatorProps = {
  label: string;
  onPreviousMonth: () => void;
  onNextMonth: () => void;
  className?: string;
};

export function MonthNavigator({ label, onPreviousMonth, onNextMonth, className }: MonthNavigatorProps) {
  const { t } = useTranslation("dashboard");
  const button = "h-9 w-9 hover:bg-transparent hover:text-current hover:opacity-70";

  return (
    <div className={cn("-ml-2 flex items-center", className)}>
      <Button variant="ghost" size="icon" className={button} onClick={onPreviousMonth} aria-label={t("previousMonth")}>
        <ChevronLeft className="h-5 w-5" />
      </Button>
      <span className="min-w-28 text-center text-lg font-semibold">{label}</span>
      <Button variant="ghost" size="icon" className={button} onClick={onNextMonth} aria-label={t("nextMonth")}>
        <ChevronRight className="h-5 w-5" />
      </Button>
    </div>
  );
}
