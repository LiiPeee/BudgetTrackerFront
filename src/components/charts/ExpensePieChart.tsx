import { getCategoryLabel } from "@/helper/category";
import { formatBRLMasked } from "@/helper/utils";
import { CategoryChartData } from "@/hooks/transaction/use-expense-by-category";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { useTranslation } from "react-i18next";

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: CategoryChartData }>;
  isHidden: boolean;
}

const CustomTooltip = ({ active, payload, isHidden }: CustomTooltipProps) => {
  if (!active || !payload?.length) return null;
  const data = payload[0].payload;
  return (
    <div className="rounded-lg border border-border/50 bg-background px-3 py-2 text-xs shadow-xl">
      <p className="font-medium mb-1">{getCategoryLabel(data.category)}</p>
      <p className="text-muted-foreground">{formatBRLMasked(data.total, isHidden)}</p>
      <p className="text-muted-foreground">{data.percentage.toFixed(1)}%</p>
    </div>
  );
};

interface ExpensePieChartProps {
  data: CategoryChartData[];
  totalExpense: number;
  compact?: boolean;
  layout?: "column" | "side";
  // Obrigatório (sem default) para forçar toda página que reusa este componente a decidir
  // explicitamente de onde vem seu próprio estado de ocultar valores — nunca lido do contexto global aqui.
  isHidden: boolean;
}

export function ExpensePieChart({ data, totalExpense, compact = false, layout = "column", isHidden }: ExpensePieChartProps) {
  const { t } = useTranslation();

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-40 text-muted-foreground text-sm">
        {t("chartEmpty")}
      </div>
    );
  }

  if (layout === "side") {
    return (
      <div className="flex flex-col sm:flex-row items-center gap-6">
        <div className="w-full sm:w-72 shrink-0" style={{ height: 280 }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} cx="50%" cy="50%" innerRadius={70} outerRadius={110} paddingAngle={2} dataKey="total">
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} stroke="transparent" aria-label={getCategoryLabel(entry.category)} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip isHidden={isHidden} />} />
              <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" className="fill-foreground">
                <tspan x="50%" dy="-0.5em" fontSize={13} fill="currentColor" opacity={0.6}>{t("chartTotal")}</tspan>
                <tspan x="50%" dy="1.4em" fontSize={16} fontWeight="bold" fill="currentColor">{formatBRLMasked(totalExpense, isHidden)}</tspan>
              </text>
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="flex-1 w-full flex flex-col gap-2.5 min-w-0">
          {data.map((item) => (
            <div key={item.category} className="flex items-center gap-2 text-sm">
              <div className="w-3 h-3 rounded-sm shrink-0" style={{ backgroundColor: item.fill }} />
              <span className="font-medium">{getCategoryLabel(item.category)}</span>
              <span className="text-muted-foreground ml-1">{formatBRLMasked(item.total, isHidden)}</span>
              <span className="font-semibold text-right ml-auto">{item.percentage.toFixed(1)}%</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const innerRadius = compact ? 50 : 70;
  const outerRadius = compact ? 80 : 110;
  const chartHeight = compact ? 200 : 280;

  return (
    <div className="flex flex-col gap-4">
      <div style={{ height: chartHeight }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} cx="50%" cy="50%" innerRadius={innerRadius} outerRadius={outerRadius} paddingAngle={2} dataKey="total">
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} stroke="transparent" aria-label={getCategoryLabel(entry.category)} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip isHidden={isHidden} />} />
            <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" className="fill-foreground">
              <tspan x="50%" dy="-0.5em" fontSize={compact ? 11 : 13} fill="currentColor" opacity={0.6}>
                {t("chartTotal")}
              </tspan>
              <tspan x="50%" dy="1.4em" fontSize={compact ? 13 : 16} fontWeight="bold" fill="currentColor">
                {formatBRLMasked(totalExpense, isHidden)}
              </tspan>
            </text>
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className={`grid gap-2 ${compact ? "grid-cols-1" : "grid-cols-2"}`}>
        {(compact ? data.slice(0, 5) : data).map((item) => (
          <div key={item.category} className="flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: item.fill }} />
              <span className="text-muted-foreground truncate">{getCategoryLabel(item.category)}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {!compact && (
                <span className="text-foreground font-medium">{formatBRLMasked(item.total, isHidden)}</span>
              )}
              <span className="text-muted-foreground w-10 text-right">{item.percentage.toFixed(1)}%</span>
            </div>
          </div>
        ))}
        {compact && data.length > 5 && (
          <p className="text-xs text-muted-foreground text-center mt-1">
            {t("moreCategories", { value: data.length - 5 })}
          </p>
        )}
      </div>
    </div>
  );
}
