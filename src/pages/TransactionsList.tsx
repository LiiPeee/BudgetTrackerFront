import { Header } from "@/components/layout/Header";
import { PageHeader } from "@/components/layout/PageHeader";
import { MonthNavigator } from "@/components/dashboard/MonthNavigator";
import { HideValuesToggle } from "@/components/layout/HideValuesToggle";
import { TransactionFormDialog } from "@/components/transactions/TransactionFormDialog";
import { QuickFilters } from "@/components/transactions/QuickFilters";
import { TransactionsCompactList } from "@/components/transactions/TransactionsCompactList";
import { TransactionsFiltersCard } from "@/components/transactions/TransactionsFiltersCard";
import { TransactionsPaginatedTable } from "@/components/transactions/TransactionsPaginatedTable";
import { TransactionsSummaryCards } from "@/components/transactions/TransactionsSummaryCards";
import { ErrorStateCard } from "@/components/ui/async-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LoadingButton } from "@/components/ui/loading-button";
import { RefreshAllButton } from "@/components/ui/RefreshAll";
import { TRANSACTION_CATEGORY_OPTIONS } from "@/constants/transaction-categories";
import { getCategoryLabel, toCategoryKey } from "@/helper/category";
import { exportCsv } from "@/helper/csv";
import type { TransactionForm } from "@/helper/transaction";
import { buildTransactionsCsv } from "@/helper/transaction-export";
import { getMonthNames } from "@/helper/utils";
import { useContact } from "@/hooks/contact/use-contact";
import { useIsCompact } from "@/hooks/use-is-compact";
import { useProductTour } from "@/hooks/use-product-tour";
import { useTransaction } from "@/hooks/transaction/use-create-transaction";
import { useFinancialSummary } from "@/hooks/transaction/use-financial-summary";
import { fetchAllTransactions, useAllTransactions, useTransactionsList } from "@/hooks/transaction/use-get-transactions";
import { isTransactionFilterPreset, useTransactionFilters } from "@/hooks/transaction/use-transaction-filters";
import { getErrorMessage } from "@/lib/api";
import { useQueryClient } from "@tanstack/react-query";
import { Download, Search } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import { toast } from "sonner";

const TransactionsList = () => {
  const { t, i18n } = useTranslation("transactions");
  const queryClient = useQueryClient();
  const location = useLocation();
  const filterPreset = isTransactionFilterPreset(location.state) ? location.state : undefined;
  const [isExporting, setIsExporting] = useState(false);
  const isCompact = useIsCompact();
  // Os filtros completos ficam atrás de um botão, para a lista aparecer primeiro.
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");

  useProductTour("transactions");

  const { handleDelete, handleEdit, handleTogglePaid, submitTransaction, onOpenChange, transactionDefaults, editingTransaction, isDialogOpen } =
    useTransaction();

  const { contacts, getAllContact } = useContact();

  const {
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
    goToPage,
    resetToFirstPage,
    quickFilter,
    showQuickFilter,
    showPeriod,
  } = useTransactionFilters(filterPreset);

  const {
    expenseMonthTotal,
    incomeMonthTotal,
    economyMonthTotal,
    isFetching: isSummaryFetching,
    hasError: hasSummaryError,
    refetch: refetchSummary,
  } = useFinancialSummary(activePeriod.month, activePeriod.year);

  const {
    transactions,
    currentPage: serverPage,
    totalPages,
    totalRecords,
    pageSize,
    isRefreshing,
    error: listError,
    refetch: refetchList,
  } = useTransactionsList(transactionQuery, currentPage, !isCompact);
  const everything = useAllTransactions(transactionQuery, isCompact);

  const term = toCategoryKey(search);
  const matches = (everything.data ?? []).filter((item) =>
    [item.name, item.contact?.name, getCategoryLabel(item.category?.name)].some((value) => toCategoryKey(value ?? "").includes(term)),
  );

  const monthName = getMonthNames(i18n.language)[activePeriod.month - 1];
  const monthLabel = activePeriod.year === new Date().getFullYear() ? monthName : `${monthName} ${activePeriod.year}`;
  const shiftMonth = (delta: number) => {
    const shifted = new Date(activePeriod.year, activePeriod.month - 1 + delta, 1);
    showPeriod(shifted.getMonth() + 1, shifted.getFullYear());
  };

  const handleRefresh = async () => {
    try {
      await Promise.all([queryClient.invalidateQueries({ queryKey: ["transactions"] }), getAllContact()]);
      toast.success(t("refreshSuccess"));
    } catch {
      toast.error(t("refreshError"));
    }
  };

  const handleApplyFilters = () => {
    applyFilters();
    if (isCompact) setFiltersOpen(false);
    void queryClient.invalidateQueries({ queryKey: ["transactions", "list"] });
  };

  const handleSubmitAndRefresh = async (data: TransactionForm) => {
    await submitTransaction(data);
    resetToFirstPage();
  };

  const handleExportCsv = async () => {
    setIsExporting(true);
    try {
      const allTransactions = await fetchAllTransactions(transactionQuery);
      if (allTransactions.length === 0) {
        toast.info(t("nothingToExport"));
        return;
      }
      await exportCsv(
        `transacoes-${activePeriod.year}-${String(activePeriod.month).padStart(2, "0")}.csv`,
        buildTransactionsCsv(allTransactions),
      );
      toast.success(t("exportDone"));
    } catch {
      toast.error(t("exportError"));
    } finally {
      setIsExporting(false);
    }
  };

  const monthStepper = <MonthNavigator label={monthLabel} onPreviousMonth={() => shiftMonth(-1)} onNextMonth={() => shiftMonth(1)} />;
  const form = (
    <TransactionFormDialog
      // No celular quem lança é o "+"; aqui o formulário só edita.
      trigger={isCompact ? null : undefined}
      open={isDialogOpen}
      onOpenChange={onOpenChange}
      onPrepareNew={() => void getAllContact()}
      onSubmit={handleSubmitAndRefresh}
      contacts={contacts}
      editingTransaction={editingTransaction}
      defaultValues={transactionDefaults}
      categoryOptions={TRANSACTION_CATEGORY_OPTIONS}
    />
  );
  const filters = (
    <div data-tour="filters-card" className="mb-3">
      <QuickFilters active={quickFilter} onSelect={showQuickFilter} isPanelOpen={filtersOpen} onTogglePanel={() => setFiltersOpen((open) => !open)} />
      {filtersOpen ? (
        <div className="mt-3">
          <TransactionsFiltersCard
            month={month}
            year={year}
            filterCategory={filterCategory}
            filterType={filterType}
            filterContact={filterContact}
            filterPaid={filterPaid}
            filterInstallments={filterInstallments}
            contacts={contacts}
            onChangeMonth={setMonth}
            onChangeYear={setYear}
            onChangeCategory={setFilterCategory}
            onChangeType={setFilterType}
            onChangeContact={setFilterContact}
            onChangePaid={setFilterPaid}
            onChangeInstallments={setFilterInstallments}
            onApplyFilters={handleApplyFilters}
          />
        </div>
      ) : null}
    </div>
  );
  const exportButton = (
    <LoadingButton
      variant={isCompact ? "ghost" : "outline"}
      size={isCompact ? "icon" : "default"}
      className="gap-2"
      onClick={handleExportCsv}
      isLoading={isExporting}
      loadingText={isCompact ? "" : t("exporting")}
      aria-label={t("exportCsv")}
    >
      <Download className="h-4 w-4" />
      {isCompact ? null : t("exportCsv")}
    </LoadingButton>
  );
  const listFailed = isCompact ? everything.error : listError;
  const failure = (
    <ErrorStateCard
      message={getErrorMessage(listFailed, t("loadError"))}
      onRetry={() => void (isCompact ? everything.refetch() : refetchList())}
      className="min-h-40"
    />
  );

  return (
    <div className="page-shell">
      <Header />

      {isCompact ? (
        <main className="min-h-screen bg-card">
          <h2 className="sr-only">{t("pageTitle")}</h2>
          <div className="px-4 pt-2">
            <div className="mb-2 flex items-center justify-between">
              {monthStepper}
              <div className="-mr-2 flex items-center">
                <Button variant="ghost" size="icon" aria-label={t("search")} aria-expanded={searchOpen} onClick={() => {
                  setSearchOpen((open) => !open);
                  setSearch("");
                }}>
                  <Search className="h-5 w-5" />
                </Button>
                {exportButton}
              </div>
            </div>
            {searchOpen ? (
              <Input autoFocus className="mb-3" aria-label={t("search")} placeholder={t("searchPlaceholder")} value={search} onChange={(event) => setSearch(event.target.value)} />
            ) : null}
            {filters}
          </div>
          {form}
          {listFailed ? (
            failure
          ) : (
            <TransactionsCompactList
              transactions={matches}
              isLoading={everything.isFetching}
              emptyMessage={term ? t("noMatches") : t("emptyTitle")}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onTogglePaid={handleTogglePaid}
            />
          )}
        </main>
      ) : (
        <main className="mx-auto w-full max-w-6xl px-4 py-5 md:px-8 md:py-6">
          <PageHeader title={t("pageTitle")} action={<div data-tour="new-transaction">{form}</div>} />

          <TransactionsSummaryCards
            incomeMonthTotal={incomeMonthTotal}
            expenseMonthTotal={expenseMonthTotal}
            economyMonthTotal={economyMonthTotal}
            hasError={hasSummaryError}
            onRetry={() => void refetchSummary()}
          />

          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            {monthStepper}
            <div className="flex items-center gap-1">
              <HideValuesToggle />
              <RefreshAllButton isRefreshing={isRefreshing || isSummaryFetching} onRefresh={handleRefresh} />
              {exportButton}
            </div>
          </div>
          {filters}

          {listFailed ? (
            failure
          ) : (
            <TransactionsPaginatedTable
              transactions={transactions}
              currentPage={serverPage}
              totalPages={totalPages}
              totalRecords={totalRecords}
              pageSize={pageSize}
              isLoading={isRefreshing}
              onPageChange={goToPage}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onTogglePaid={handleTogglePaid}
            />
          )}
        </main>
      )}
    </div>
  );
};

export default TransactionsList;
