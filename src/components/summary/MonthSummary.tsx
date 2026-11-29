import { Card } from "@/components/ui/card";
import { useHideValues } from "@/contexts/hide-values-context";
import { balanceTone, cn, formatBRLMasked } from "@/helper/utils";

type MonthSummaryProps = {
  labels: { balance: string; income: string; expense: string };
  income: number;
  expense: number;
  balance: number;
};

function Figure({ title, value, tone, className, emphasis }: { title: string; value: string; tone: string; className?: string; emphasis?: boolean }) {
  return (
    <div className={cn("min-w-0 p-4 md:p-5", className)}>
      <div>
        <span className="text-sm text-muted-foreground">{title}</span>
      </div>
      <p className={cn("mt-1 break-words font-semibold tabular-nums", emphasis ? "text-3xl" : "text-xl md:text-2xl", tone)}>{value}</p>
    </div>
  );
}

/** Os três números do mês, com o saldo em primeiro lugar. */
export function MonthSummary({ labels, income, expense, balance }: MonthSummaryProps) {
  const { isHidden } = useHideValues();

  return (
    <Card className="mb-5 grid grid-cols-2 md:grid-cols-3">
      <Figure
        title={labels.balance}
        value={formatBRLMasked(balance, isHidden)}
        tone={balanceTone(balance)}
        className="col-span-2 border-b border-border md:col-span-1 md:border-b-0 md:border-r"
        emphasis
      />
      <Figure title={labels.income} value={formatBRLMasked(income, isHidden)} tone="text-success" className="border-r border-border" />
      <Figure title={labels.expense} value={formatBRLMasked(expense, isHidden)} tone="text-destructive" />
    </Card>
  );
}
