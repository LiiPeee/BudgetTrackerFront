import { ErrorStateCard } from "@/components/ui/async-state";
import { useHideValues } from "@/contexts/hide-values-context";
import { cn, formatBRLMasked } from "@/helper/utils";
import { useTranslation } from "react-i18next";

type TransactionsSummaryCardsProps = {
  incomeMonthTotal: number;
  expenseMonthTotal: number;
  economyMonthTotal: number;
  hasError?: boolean;
  onRetry?: () => void;
};

/** Os três números do mês, sem caixas, acima da tabela do computador. */
export function TransactionsSummaryCards({ incomeMonthTotal, expenseMonthTotal, economyMonthTotal, hasError, onRetry }: TransactionsSummaryCardsProps) {
  const { t } = useTranslation("transactions");
  const { isHidden } = useHideValues();

  if (hasError) return <ErrorStateCard message={t("summaryError")} onRetry={onRetry} className="mb-5" />;

  const short = economyMonthTotal < 0;
  const figures = [
    { key: "balance", label: t(short ? "shortfall" : "leftOver"), value: Math.abs(economyMonthTotal), tone: cn("font-semibold", short ? "text-destructive" : "text-success") },
    { key: "income", label: t("received"), value: incomeMonthTotal, tone: "" },
    { key: "expense", label: t("spent"), value: expenseMonthTotal, tone: "" },
  ];

  return (
    <dl className="mb-5 flex flex-wrap gap-x-10 gap-y-3">
      {figures.map((figure) => (
        <div key={figure.key} data-summary={figure.key}>
          <dt className="text-[13px] text-muted-foreground">{figure.label}</dt>
          <dd className={cn("text-2xl tabular-nums", figure.tone)}>{formatBRLMasked(figure.value, isHidden)}</dd>
        </div>
      ))}
    </dl>
  );
}
