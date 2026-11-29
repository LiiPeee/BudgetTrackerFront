import { useHideValues } from "@/contexts/hide-values-context";
import type { SpendingPace } from "@/helper/spending-pace";
import { formatBRLMasked, getMonthNames } from "@/helper/utils";
import { useTranslation } from "react-i18next";

const WIDTH = 300;
const HEIGHT = 60;

function points(series: number[], max: number): string {
  const step = series.length > 1 ? WIDTH / (series.length - 1) : 0;
  return series.map((value, index) => `${(index * step).toFixed(1)},${(HEIGHT - (value / max) * (HEIGHT - 6) - 3).toFixed(1)}`).join(" ");
}

/** Gasto acumulado do mês contra o anterior, até o mesmo dia. */
export function SpendingPaceCard({ pace, previousMonth }: { pace: SpendingPace; previousMonth: number }) {
  const { t, i18n } = useTranslation("dashboard");
  const { isHidden } = useHideValues();
  const month = getMonthNames(i18n.language)[previousMonth - 1].toLowerCase();
  const key = pace.difference < 0 ? "paceLess" : pace.difference > 0 ? "paceMore" : "paceSame";
  const max = Math.max(1, ...pace.current, ...pace.previous);

  return (
    <div className="min-w-0">
      <p className="font-medium">{t(key, { value: formatBRLMasked(Math.abs(pace.difference), isHidden), month })}</p>
      <p className="mb-3 text-[13px] text-muted-foreground">{t("paceHint", { day: pace.current.length, month })}</p>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" className="h-16 w-full" role="img" aria-label={t("paceAria")}>
        <polyline points={points(pace.previous, max)} fill="none" stroke="hsl(var(--muted-foreground))" strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
        <polyline points={points(pace.current, max)} fill="none" stroke="hsl(var(--primary))" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}
