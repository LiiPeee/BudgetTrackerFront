import { QUERY_STALE_TIME } from "@/constants/query";
import { getDefaultYearMonth } from "@/helper/utils";
import i18n from "@/i18n";
import { getErrorMessage } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { getCategoryBreakdown, type CategoryChartData } from "./category-breakdown";
import { pendingExpenses } from "./pending";

export type { CategoryChartData } from "./category-breakdown";

export function useExpenseByCategory(month?: number, year?: number) {
  const ym = getDefaultYearMonth();
  const resolvedMonth = month ?? ym.month;
  const resolvedYear = year ?? ym.year;

  const query = useQuery({
    queryKey: ["transactions", "categoryBreakdown", "Expense", resolvedMonth, resolvedYear],
    queryFn: () => getCategoryBreakdown("Expense", resolvedMonth, resolvedYear),
    staleTime: QUERY_STALE_TIME,
  });

  return {
    chartData: (query.data?.chartData ?? []) as CategoryChartData[],
    totalExpense: query.data?.total ?? 0,
    transactions: query.data?.transactions ?? [],
    pending: pendingExpenses(query.data?.transactions ?? []),
    isLoading: query.isPending || query.isFetching,
    error: query.error ? getErrorMessage(query.error, i18n.t("dashboard:expenseChartError")) : null,
    refetch: () => query.refetch(),
  };
}
