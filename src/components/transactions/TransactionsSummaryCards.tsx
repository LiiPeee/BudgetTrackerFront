import { MonthSummary } from "@/components/summary/MonthSummary";
import { ErrorStateCard } from "@/components/ui/async-state";
import { useTranslation } from "react-i18next";

type TransactionsSummaryCardsProps = {
  incomeMonthTotal: number;
  expenseMonthTotal: number;
  economyMonthTotal: number;
  hasError?: boolean;
  onRetry?: () => void;
};

export function TransactionsSummaryCards({ incomeMonthTotal, expenseMonthTotal, economyMonthTotal, hasError, onRetry }: TransactionsSummaryCardsProps) {
  const { t } = useTranslation("transactions");

  if (hasError) {
    return <ErrorStateCard message={t("summaryError")} onRetry={onRetry} className="mb-5" />;
  }

  return (
    <MonthSummary
      labels={{ balance: t("balance"), income: t("income"), expense: t("expenses") }}
      income={incomeMonthTotal}
      expense={expenseMonthTotal}
      balance={economyMonthTotal}
    />
  );
}
