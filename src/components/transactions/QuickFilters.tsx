import { cn } from "@/helper/utils";
import type { QuickFilter } from "@/hooks/transaction/use-transaction-filters";
import { SlidersHorizontal } from "lucide-react";
import { useTranslation } from "react-i18next";

type QuickFiltersProps = {
  active: QuickFilter | null;
  onSelect: (filter: QuickFilter) => void;
  isPanelOpen: boolean;
  onTogglePanel: () => void;
};

const OPTIONS = [
  ["all", "quickAll"],
  ["open", "quickOpen"],
  ["income", "quickIncome"],
] as const;

const CHIP = "inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3.5 text-sm md:min-h-9";
const OFF = "border-input bg-card hover:bg-muted";
const ON = "border-brand bg-brand text-brand-foreground";

/** Os filtros de todo dia em um toque; os demais ficam em "Filtrar". */
export function QuickFilters({ active, onSelect, isPanelOpen, onTogglePanel }: QuickFiltersProps) {
  const { t } = useTranslation("transactions");

  return (
    <div className="flex flex-wrap gap-2">
      {OPTIONS.map(([filter, label]) => (
        <button key={filter} type="button" aria-pressed={active === filter} className={cn(CHIP, active === filter ? ON : OFF)} onClick={() => onSelect(filter)}>
          {t(label)}
        </button>
      ))}
      <button type="button" aria-expanded={isPanelOpen} className={cn(CHIP, active === null ? ON : OFF)} onClick={onTogglePanel}>
        <SlidersHorizontal className="h-4 w-4" />
        {t("filter")}
      </button>
    </div>
  );
}
