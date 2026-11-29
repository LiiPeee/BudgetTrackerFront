import { MonthNavigator } from "@/components/dashboard/MonthNavigator";
import { DueList, HomeSection, TopCategories } from "@/components/home/HomeLists";
import { MonthOverview } from "@/components/home/MonthOverview";
import { SpendingPaceCard } from "@/components/home/SpendingPaceCard";
import { Header } from "@/components/layout/Header";
import { HideValuesToggle } from "@/components/layout/HideValuesToggle";
import { TransactionFormDialog } from "@/components/transactions/TransactionFormDialog";
import { ErrorStateCard, LoadingStateCard } from "@/components/ui/async-state";
import { RefreshAllButton } from "@/components/ui/RefreshAll";
import { TRANSACTION_CATEGORY_OPTIONS } from "@/constants/transaction-categories";
import { useHideValues } from "@/contexts/hide-values-context";
import { summarizeBudgetAlerts } from "@/helper/budget";
import { paceDay, spendingPace } from "@/helper/spending-pace";
import { formatBRLMasked } from "@/helper/utils";
import { useBudgetAlerts } from "@/hooks/budget/use-budget-alerts";
import { useContact } from "@/hooks/contact/use-contact";
import { useTransaction } from "@/hooks/transaction/use-create-transaction";
import { useExpenseByCategory } from "@/hooks/transaction/use-expense-by-category";
import { useFinancialSummary } from "@/hooks/transaction/use-financial-summary";
import { useIsCompact } from "@/hooks/use-is-compact";
import { useMonthNavigation } from "@/hooks/use-month-navigation";
import { useProductTour } from "@/hooks/use-product-tour";
import { AlertTriangle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

const Dashboard = () => {
  const { t } = useTranslation("dashboard");
  const { isHidden } = useHideValues();
  const isCompact = useIsCompact();
  const { month, year, shortLabel, goToPreviousMonth, goToNextMonth } = useMonthNavigation();
  const previous = month === 1 ? { month: 12, year: year - 1 } : { month: month - 1, year };
  const today = new Date();

  const summary = useFinancialSummary(month, year);
  const spending = useExpenseByCategory(month, year);
  const previousSpending = useExpenseByCategory(previous.month, previous.year);
  const pace = spending.isLoading || previousSpending.isLoading ? null : spendingPace(spending.transactions, previousSpending.transactions, paceDay(month, year, today));
  const pendingTotal = spending.pending.reduce((total, item) => total + (Number(item.amount) || 0), 0);

  const { submitTransaction, onOpenChange, transactionDefaults, editingTransaction, isDialogOpen } = useTransaction();
  const { contacts, getAllContact } = useContact();
  const { data: monthBudgets } = useBudgetAlerts(month, year);
  const overBudgetCount = summarizeBudgetAlerts(monthBudgets ?? []).over;

  useProductTour("dashboard");

  const isRefreshing = summary.isFetching || spending.isLoading;
  const handleRefresh = async () => {
    await Promise.all([summary.refetch(), spending.refetch(), previousSpending.refetch()]);
  };

  const monthStepper = <MonthNavigator label={shortLabel} onPreviousMonth={goToPreviousMonth} onNextMonth={goToNextMonth} />;
  const tools = (
    <div className="flex items-center">
      <HideValuesToggle className="hover:bg-transparent hover:text-current hover:opacity-70" />
      <RefreshAllButton isRefreshing={isRefreshing} onRefresh={handleRefresh} className="hover:bg-transparent hover:text-current hover:opacity-70" />
    </div>
  );
  const overview = summary.hasError ? (
    <ErrorStateCard message={t("summaryError")} onRetry={handleRefresh} />
  ) : (
    <MonthOverview income={summary.incomeMonthTotal} expense={summary.expenseMonthTotal} balance={summary.economyMonthTotal} onBrand={isCompact} />
  );

  return (
    <div className="page-shell">
      <Header />
      <main className="mx-auto w-full max-w-6xl md:px-8 md:py-6">
        <h2 className="sr-only">{t("title")}</h2>

        {isCompact ? (
          <header data-tour="summary-cards" className="bg-brand px-4 pb-5 pt-2 text-brand-foreground">
            <div className="mb-3 flex items-center justify-between">
              {monthStepper}
              {tools}
            </div>
            {overview}
          </header>
        ) : (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              {monthStepper}
              <div className="flex items-center gap-2">
                {tools}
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
              </div>
            </div>
            <div data-tour="summary-cards" className="mb-4 grid items-center gap-6 rounded-lg border border-border bg-card p-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
              {overview}
              {pace ? <SpendingPaceCard pace={pace} previousMonth={previous.month} /> : null}
            </div>
          </>
        )}

        {isCompact && pace ? (
          <div className="bg-card px-4 py-4">
            <SpendingPaceCard pace={pace} previousMonth={previous.month} />
          </div>
        ) : null}

        {overBudgetCount > 0 ? (
          <div role="alert" className="flex items-center gap-2 border-t-8 border-background bg-card px-4 text-sm text-destructive md:mb-4 md:rounded-lg md:border md:border-border">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span className="sr-only">{t("budgetAlertTitle")}</span>
            <Link to="/budgets" className="flex min-h-11 flex-1 flex-wrap items-center justify-between gap-x-3">
              <span>{t("budgetAlert", { count: overBudgetCount })}</span>
              <span className="font-medium underline underline-offset-4">{t("viewBudgets")}</span>
            </Link>
          </div>
        ) : null}

        <div className="grid items-start md:grid-cols-2 md:gap-4">
          <HomeSection title={t("toPay")} aside={spending.pending.length > 0 ? formatBRLMasked(pendingTotal, isHidden) : null}>
            {spending.isLoading ? <LoadingStateCard className="h-32" lines={3} /> : <DueList transactions={spending.pending} today={today} />}
          </HomeSection>

          <HomeSection
            tour="expense-chart"
            title={t("whereItWent")}
            aside={
              <Link to="/reports" className="inline-flex min-h-11 items-center md:min-h-8">
                {t("viewReport")}
              </Link>
            }
          >
            {spending.isLoading ? (
              <LoadingStateCard className="h-32" lines={3} />
            ) : spending.error ? (
              <ErrorStateCard message={spending.error} onRetry={handleRefresh} className="h-40" />
            ) : (
              <TopCategories data={spending.chartData} />
            )}
          </HomeSection>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
