import { cn } from "@/helper/utils";
import { Wallet } from "lucide-react";
import { useTranslation } from "react-i18next";

export function BrandMark({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground", className)}>
      <Wallet className="h-1/2 w-1/2" />
    </span>
  );
}

export function Brand({ onBrand }: { onBrand?: boolean }) {
  const { t } = useTranslation();
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <BrandMark className={onBrand ? "bg-brand-active text-brand-foreground" : undefined} />
      <span className={cn("truncate text-[15px] font-semibold", onBrand ? "text-brand-foreground" : "text-foreground")}>{t("appName")}</span>
    </span>
  );
}
