import { resolveQueryPeriod, type TransactionListQuery } from "@/hooks/transaction/use-get-transactions";
import { toCategoryKey } from "@/helper/category";
import { getDefaultYearMonth, monthNames } from "@/helper/utils";
import i18n from "@/i18n";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";

type ActiveQueryKind =
  | { kind: "all" }
  | { kind: "type"; typeName: string }
  | { kind: "categoryType"; category: string; typeName: string }
  | { kind: "contactType"; contactId: string; typeName: string }
  | { kind: "paid"; paid: boolean }
  | { kind: "installments"; typeName: string };

export type QuickFilter = "all" | "open" | "income";

const QUICK_FILTERS: Record<QuickFilter, ActiveQueryKind> = {
  all: { kind: "all" },
  open: { kind: "paid", paid: false },
  income: { kind: "type", typeName: "INCOME" },
};

function toQuickFilter(active: ActiveQueryKind): QuickFilter | null {
  if (active.kind === "all") return "all";
  if (active.kind === "paid") return active.paid ? null : "open";
  if (active.kind === "type") return active.typeName === "INCOME" ? "income" : null;
  return null;
}

export type TransactionFilterPreset = ActiveQueryKind & { period: { month: number; year: number } };

export function isTransactionFilterPreset(value: unknown): value is TransactionFilterPreset {
  if (typeof value !== "object" || value === null) return false;
  const preset = value as Record<string, unknown>;

  const period = preset.period as Record<string, unknown> | undefined;
  if (typeof period !== "object" || period === null || typeof period.month !== "number" || typeof period.year !== "number") {
    return false;
  }

  switch (preset.kind) {
    case "all":
      return true;
    case "type":
    case "installments":
      return typeof preset.typeName === "string";
    case "categoryType":
      return typeof preset.category === "string" && typeof preset.typeName === "string";
    case "contactType":
      return typeof preset.contactId === "string" && typeof preset.typeName === "string";
    case "paid":
      return typeof preset.paid === "boolean";
    default:
      return false;
  }
}

export interface UseTransactionFiltersResult {
  month: string;
  year: string;
  filterCategory: string;
  filterType: string;
  filterContact: string;
  filterPaid: string;
  filterInstallments: string;
  setMonth: (value: string) => void;
  setYear: (value: string) => void;
  setFilterCategory: (value: string) => void;
  setFilterType: (value: string) => void;
  setFilterContact: (value: string) => void;
  setFilterPaid: (value: string) => void;
  setFilterInstallments: (value: string) => void;

  transactionQuery: TransactionListQuery;
  currentPage: number;
  activePeriod: { month: number; year: number };

  applyFilters: () => void;
  /** Filtro de um toque ativo, ou `null` quando vale um filtro montado no cartão. */
  quickFilter: QuickFilter | null;
  showQuickFilter: (filter: QuickFilter) => void;
  showPeriod: (month: number, year: number) => void;
  goToPage: (page: number) => void;
  resetToFirstPage: () => void;
}

export function useTransactionFilters(preset?: TransactionFilterPreset): UseTransactionFiltersResult {
  const [filterCategory, setFilterCategory] = useState<string>(preset?.kind === "categoryType" ? toCategoryKey(preset.category).toUpperCase() : "all");
  const [filterType, setFilterType] = useState<string>(preset && "typeName" in preset ? preset.typeName : "all");
  const [filterContact, setFilterContact] = useState<string>(preset?.kind === "contactType" ? preset.contactId : "all");
  const [filterPaid, setFilterPaid] = useState<string>("all");
  const [filterInstallments, setFilterInstallments] = useState<string>(preset?.kind === "installments" ? "true" : "all");
  const [activeQueryKind, setActiveQueryKind] = useState<ActiveQueryKind>(() => preset ?? { kind: "all" });
  const [currentPage, setCurrentPage] = useState(1);
  const initialPeriod = preset?.period ?? getDefaultYearMonth();
  const [month, setMonth] = useState<string>(() => monthNames[initialPeriod.month - 1]);
  const [year, setYear] = useState<string>(() => String(initialPeriod.year));

  const [activePeriod, setActivePeriod] = useState<{ month: number; year: number }>(() =>
    preset ? preset.period : resolveQueryPeriod("all", ""),
  );

  const transactionQuery = useMemo((): TransactionListQuery => {
    if (activeQueryKind.kind === "paid") {
      return { kind: "paid", paid: activeQueryKind.paid, month: activePeriod.month, year: activePeriod.year };
    }
    if (activeQueryKind.kind === "installments") {
      return { kind: "installments", typeName: activeQueryKind.typeName, month: activePeriod.month, year: activePeriod.year };
    }
    if (activeQueryKind.kind === "type") {
      return { kind: "type", typeName: activeQueryKind.typeName, month: activePeriod.month, year: activePeriod.year };
    }
    if (activeQueryKind.kind === "categoryType") {
      return {
        kind: "categoryType",
        category: activeQueryKind.category,
        typeName: activeQueryKind.typeName,
        month: activePeriod.month,
        year: activePeriod.year,
      };
    }
    if (activeQueryKind.kind === "contactType") {
      return {
        kind: "contactType",
        contactId: activeQueryKind.contactId,
        typeName: activeQueryKind.typeName,
        month: activePeriod.month,
        year: activePeriod.year,
      };
    }
    return { kind: "all", month: activePeriod.month, year: activePeriod.year };
  }, [activeQueryKind, activePeriod]);

  const applyFilters = useCallback(() => {
    const committed = resolveQueryPeriod(month, year);
    const commit = (kind: ActiveQueryKind) => {
      setActivePeriod(committed);
      setActiveQueryKind(kind);
      setCurrentPage(1);
    };

    if (filterPaid !== "all") {
      setFilterCategory("all");
      setFilterType("all");
      setFilterContact("all");
      setFilterInstallments("all");
      commit({ kind: "paid", paid: filterPaid === "true" });
      return;
    }

    if (filterInstallments !== "all") {
      if (filterType === "all") {
        toast.error(i18n.t("transactions:typeRequired"));
        return;
      }
      setFilterCategory("all");
      setFilterContact("all");
      setFilterPaid("all");
      commit({ kind: "installments", typeName: filterType });
      return;
    }

    if (filterCategory === "all" && filterType === "all" && filterContact === "all") {
      commit({ kind: "all" });
      return;
    }

    if (filterContact !== "all" && filterType !== "all") {
      setFilterPaid("all");
      // A API não combina contato e categoria; o seletor não pode fingir que combina.
      setFilterCategory("all");
      commit({ kind: "contactType", contactId: filterContact, typeName: filterType });
      return;
    }

    if (filterCategory === "all" && filterType !== "all") {
      setFilterPaid("all");
      commit({ kind: "type", typeName: filterType });
      return;
    }

    if (filterCategory !== "all" && filterType !== "all") {
      setFilterPaid("all");
      commit({ kind: "categoryType", category: filterCategory, typeName: filterType });
      return;
    }

    toast.error(i18n.t("transactions:typeRequired"));
  }, [month, year, filterPaid, filterInstallments, filterCategory, filterType, filterContact]);

  const showQuickFilter = useCallback((filter: QuickFilter) => {
    const kind = QUICK_FILTERS[filter];
    setFilterCategory("all");
    setFilterContact("all");
    setFilterInstallments("all");
    setFilterType(kind.kind === "type" ? kind.typeName : "all");
    setFilterPaid(kind.kind === "paid" ? "false" : "all");
    setActiveQueryKind(kind);
    setCurrentPage(1);
  }, []);

  const showPeriod = useCallback((nextMonth: number, nextYear: number) => {
    setMonth(monthNames[nextMonth - 1]);
    setYear(String(nextYear));
    setActivePeriod({ month: nextMonth, year: nextYear });
    setCurrentPage(1);
  }, []);

  const goToPage = useCallback((page: number) => setCurrentPage(page), []);
  const resetToFirstPage = useCallback(() => setCurrentPage(1), []);

  return {
    month,
    year,
    filterCategory,
    filterType,
    filterContact,
    filterPaid,
    filterInstallments,
    setMonth,
    setYear,
    setFilterCategory,
    setFilterType,
    setFilterContact,
    setFilterPaid,
    setFilterInstallments,
    transactionQuery,
    currentPage,
    activePeriod,
    applyFilters,
    quickFilter: toQuickFilter(activeQueryKind),
    showQuickFilter,
    showPeriod,
    goToPage,
    resetToFirstPage,
  };
}
