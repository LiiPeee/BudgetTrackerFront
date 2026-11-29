import { getCategoryLabel } from "@/helper/category";
import { formatBRLMasked } from "@/helper/utils";
import type { CategoryChartData } from "@/hooks/transaction/category-breakdown";
import { useTranslation } from "react-i18next";

/** Categorias em barras: nomes e valores legíveis sem depender de cores nem de toque. */
export function CategoryBars({ data, isHidden }: { data: CategoryChartData[]; isHidden: boolean }) {
  const { t } = useTranslation();

  if (data.length === 0) return <p className="py-6 text-center text-sm text-muted-foreground">{t("chartEmpty")}</p>;

  return (
    <ul className="space-y-3">
      {data.map((item) => (
        <li key={item.category} className="space-y-1.5">
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 truncate">{getCategoryLabel(item.category)}</span>
            <span className="shrink-0 tabular-nums">
              {formatBRLMasked(item.total, isHidden)}
              <span className="ml-2 inline-block w-12 text-right text-muted-foreground">{item.percentage.toFixed(1)}%</span>
            </span>
          </div>
          <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-primary" style={{ width: `${item.percentage}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
