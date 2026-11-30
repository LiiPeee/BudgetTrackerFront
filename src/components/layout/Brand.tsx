import { cn } from "@/helper/utils";
import { useTranslation } from "react-i18next";

/** A marca é o mesmo desenho do ícone do app e da aba do navegador (public/favicon.svg). */
export function BrandMark({ className }: { className?: string }) {
  return <img src="/favicon.svg" alt="" className={cn("h-8 w-8 shrink-0 rounded-md", className)} />;
}

export function Brand({ onBrand }: { onBrand?: boolean }) {
  const { t } = useTranslation();
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <BrandMark />
      <span className={cn("truncate text-[15px] font-semibold", onBrand ? "text-brand-foreground" : "text-foreground")}>{t("appName")}</span>
    </span>
  );
}
