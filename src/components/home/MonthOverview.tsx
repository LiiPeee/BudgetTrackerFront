import { useHideValues } from "@/contexts/hide-values-context";
import { cn, formatBRLMasked } from "@/helper/utils";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

type MonthOverviewProps = {
  income: number;
  expense: number;
  balance: number;
  /** Fundo na cor da marca (topo do celular). */
  onBrand?: boolean;
  /** Troca de mês e ações, acima do número. */
  header?: ReactNode;
};

/** Quanto sobrou (ou faltou) no mês, com o que saiu em relação ao que entrou. */
export function MonthOverview({ income, expense, balance, onBrand, header }: MonthOverviewProps) {
  const { t } = useTranslation("dashboard");
  const { isHidden } = useHideValues();
  const short = balance < 0;
  const spentShare = income > 0 ? Math.min(100, (expense / income) * 100) : expense > 0 ? 100 : 0;
  const quiet = onBrand ? "text-brand-muted" : "text-muted-foreground";

  return (
    <div data-summary="overview">
      {header}
      <p className={cn("text-sm", quiet)}>{t(short ? "shortfall" : "leftOver")}</p>
      <p
        data-summary="balance"
        className={cn(
          "break-words text-4xl font-semibold tabular-nums md:text-[2.6rem]",
          onBrand ? "text-brand-foreground" : short ? "text-destructive" : "text-success",
        )}
      >
        {formatBRLMasked(Math.abs(balance), isHidden)}
      </p>
      <div aria-hidden="true" className={cn("mb-2 mt-3 h-1.5 overflow-hidden rounded-full", onBrand ? "bg-brand-track" : "bg-muted")}>
        <div className={cn("h-full rounded-full", short ? "bg-destructive" : onBrand ? "bg-brand-accent" : "bg-primary")} style={{ width: `${spentShare}%` }} />
      </div>
      <div className={cn("flex flex-wrap justify-between gap-x-4 text-[13px] tabular-nums", quiet)}>
        <span data-summary="expense">
          {t("spent")} {formatBRLMasked(expense, isHidden)}
        </span>
        <span data-summary="income">
          {t("received")} {formatBRLMasked(income, isHidden)}
        </span>
      </div>
    </div>
  );
}
