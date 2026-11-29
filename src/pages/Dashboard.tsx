import { CategoryBars } from "@/components/dashboard/CategoryBars";
import { MonthNavigator } from "@/components/dashboard/MonthNavigator";
import { PendingList } from "@/components/dashboard/PendingList";
import { MonthSummary } from "@/components/summary/MonthSummary";
import { Header } from "@/components/layout/Header";
import { PageHeader } from "@/components/layout/PageHeader";
import { HideValuesToggle } from "@/components/layout/HideValuesToggle";
import { TransactionFormDialog } from "@/components/transactions/TransactionFormDialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ErrorStateCard, LoadingStateCard } from "@/components/ui/async-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RefreshAllButton } from "@/components/ui/RefreshAll";
import { TRANSACTION_CATEGORY_OPTIONS } from "@/constants/transaction-categories";
import { useHideValues } from "@/contexts/hide-values-context";
import { summarizeBudgetAlerts } from "@/helper/budget";
import { useBudgetAlerts } from "@/hooks/budget/use-budget-alerts";
import { useContact } from "@/hooks/contact/use-contact";
import { useTransaction } from "@/hooks/transaction/use-create-transaction";
import { useExpenseByCategory } from "@/hooks/transaction/use-expense-by-category";
import { useFinancialSummary } from "@/hooks/transaction/use-financial-summary";
import { useIsCompact } from "@/hooks/use-is-compact";
import { useIncomeByCategory } from "@/hooks/transaction/use-income-by-category";
import { useMonthNavigation } from "@/hooks/use-month-navigation";
import { useProductTour } from "@/hooks/use-product-tour";
import { AlertTriangle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

const Dashboard = () => {
  const { t } = useTranslation("dashboard");
  const { isHidden } = useHideValues();
  const isCompact = useIsCompact();
  const { month, year, label: monthLabel, goToPreviousMonth, goToNextMonth } = useMonthNavigation();

  const {
    isFetching: isRefreshingSummary,
    expenseMonthTotal,
    incomeMonthTotal,
    economyMonthTotal,
    refetch: refetchSummary,
    hasError: hasSummaryError,
  } = useFinancialSummary(month, year);
  const {
    isLoading: isLoadingChart,
    error: expenseChartError,
    chartData,
    pending,
    refetch: refetchExpenseChart,
  } = useExpenseByCategory(month, year);
  const {
    isLoading: isLoadingIncomeChart,
    error: incomeChartError,
    chartData: incomeChartData,
    refetch: refetchIncomeChart,
  } = useIncomeByCategory(month, year);

  const { submitTransaction, onOpenChange, transactionDefaults, editingTransaction, isDialogOpen } = useTransaction();
  const { contacts, getAllContact } = useContact();
  const { data: monthBudgets } = useBudgetAlerts(month, year);

  const overBudgetCount = summarizeBudgetAlerts(monthBudgets ?? []).over;

  useProductTour("dashboard");

  const isRefreshing = isRefreshingSummary || isLoadingChart || isLoadingIncomeChart;

  async function handleRefresh() {
    await Promise.all([refetchSummary(), refetchExpenseChart(), refetchIncomeChart()]);
  }

  return (
    <div className="page-shell">
      <Header />
      <main className="mx-auto w-full max-w-6xl px-4 py-5 md:px-8 md:py-6">
        <PageHeader
          title={t("title")}
          action={
            // No celular, quem lança é o "+" da barra inferior.
            isCompact ? null : (
              <TransactionFormDialog
                open={isDialogOpen}
                onOpenChange={onOpenChange}
                onPrepareNew={() => void getAllContact()}
                onSubmit={submitTransaction}
                contacts={contacts}
                editingTransaction={editingTransaction}
                defaultValues={transactionDefaults}
                categoryOptions={TRANSACTION_CATEGORY_OPTIONS}
              />
            )
          }
        />

        <div className="mb-4 flex items-center justify-between gap-2">
          <MonthNavigator label={monthLabel} onPreviousMonth={goToPreviousMonth} onNextMonth={goToNextMonth} />
          <div className="flex items-center">
            <HideValuesToggle />
            <RefreshAllButton isRefreshing={isRefreshing} onRefresh={handleRefresh} />
          </div>
        </div>

        {overBudgetCount > 0 ? (
          <Alert variant="destructive" className="mb-4">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>{t("budgetAlertTitle")}</AlertTitle>
            <AlertDescription className="flex flex-wrap items-center justify-between gap-2">
              <span>{t("budgetAlert", { count: overBudgetCount })}</span>
              <Link to="/budgets" className="font-medium underline underline-offset-4">
                {t("viewBudgets")}
              </Link>
            </AlertDescription>
          </Alert>
        ) : null}

        {hasSummaryError ? (
          <ErrorStateCard message={t("summaryError")} onRetry={handleRefresh} className="mb-5" />
        ) : (
          <div data-tour="summary-cards">
            <MonthSummary
              labels={{ balance: t("savings"), income: t("income"), expense: t("expenses") }}
              income={incomeMonthTotal}
              expense={expenseMonthTotal}
              balance={economyMonthTotal}
            />
          </div>
        )}

        <div className="grid items-start gap-5 lg:grid-cols-2">
          <Card className="min-w-0">
            <CardHeader>
              <CardTitle>{t("toPay")}</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoadingChart ? <LoadingStateCard className="h-32" lines={3} /> : <PendingList transactions={pending} isHidden={isHidden} />}
            </CardContent>
          </Card>

          <Card data-tour="expense-chart" className="min-w-0">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle>{t("expensesByCategory")}</CardTitle>
              <ReportLink label={t("viewReport")} />
            </CardHeader>
            <CardContent>
              {isLoadingChart ? (
                <LoadingStateCard className="h-40" lines={3} />
              ) : expenseChartError ? (
                <ErrorStateCard message={expenseChartError} onRetry={handleRefresh} className="h-40" />
              ) : (
                <CategoryBars data={chartData} isHidden={isHidden} />
              )}
            </CardContent>
          </Card>

          <Card className="min-w-0">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle>{t("incomeByCategory")}</CardTitle>
              <ReportLink label={t("viewReport")} />
            </CardHeader>
            <CardContent>
              {isLoadingIncomeChart ? (
                <LoadingStateCard className="h-40" lines={3} />
              ) : incomeChartError ? (
                <ErrorStateCard message={incomeChartError} onRetry={handleRefresh} className="h-40" />
              ) : (
                <CategoryBars data={incomeChartData} isHidden={isHidden} />
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

function ReportLink({ label }: { label: string }) {
  return (
    <Button asChild variant="ghost" size="sm" className="-my-2 text-muted-foreground">
      <Link to="/reports">{label}</Link>
    </Button>
  );
}

export default Dashboard;
