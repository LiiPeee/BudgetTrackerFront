import { Header } from "@/components/layout/Header";
import { PageHeader } from "@/components/layout/PageHeader";
import { HideValuesToggle } from "@/components/layout/HideValuesToggle";
import { TransactionFormDialog } from "@/components/transactions/TransactionFormDialog";
import { TransactionsFiltersCard } from "@/components/transactions/TransactionsFiltersCard";
import { TransactionsPaginatedTable } from "@/components/transactions/TransactionsPaginatedTable";
import { TransactionsSummaryCards } from "@/components/transactions/TransactionsSummaryCards";
import { ErrorStateCard } from "@/components/ui/async-state";
import { Button } from "@/components/ui/button";
import { LoadingButton } from "@/components/ui/loading-button";
import { RefreshAllButton } from "@/components/ui/RefreshAll";
import { TRANSACTION_CATEGORY_OPTIONS } from "@/constants/transaction-categories";
import { exportCsv } from "@/helper/csv";
import type { TransactionForm } from "@/helper/transaction";
import { buildTransactionsCsv } from "@/helper/transaction-export";
import { useContact } from "@/hooks/contact/use-contact";
import { useIsCompact } from "@/hooks/use-is-compact";
import { useProductTour } from "@/hooks/use-product-tour";
import { useTransaction } from "@/hooks/transaction/use-create-transaction";
import { useFinancialSummary } from "@/hooks/transaction/use-financial-summary";
import { fetchAllTransactions, useTransactionsList } from "@/hooks/transaction/use-get-transactions";
import { isTransactionFilterPreset, useTransactionFilters } from "@/hooks/transaction/use-transaction-filters";
import { getErrorMessage } from "@/lib/api";
import { useQueryClient } from "@tanstack/react-query";
import { Download, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import { toast } from "sonner";

const TransactionsList = () => {
  const { t } = useTranslation("transactions");
  const queryClient = useQueryClient();
  const location = useLocation();
  const filterPreset = isTransactionFilterPreset(location.state) ? location.state : undefined;
  const [isExporting, setIsExporting] = useState(false);
  const isCompact = useIsCompact();
  // No celular os filtros ficam atrás de um botão, para a lista aparecer primeiro.
  const [filtersOpen, setFiltersOpen] = useState(false);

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
  } = useTransactionsList(transactionQuery, currentPage);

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
    setFiltersOpen(false);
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

  return (
    <div className="page-shell">
      <Header />

      <main className="mx-auto w-full max-w-7xl px-4 py-5 md:px-6 md:py-6">
        <PageHeader
          title={t("pageTitle")}
          action={
            <div data-tour={isCompact ? undefined : "new-transaction"}>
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
            </div>
          }
        />

        <TransactionsSummaryCards
          incomeMonthTotal={incomeMonthTotal}
          expenseMonthTotal={expenseMonthTotal}
          economyMonthTotal={economyMonthTotal}
          hasError={hasSummaryError}
          onRetry={() => void refetchSummary()}
        />

        <div data-tour="filters-card">
          <div className="mb-3 flex items-center gap-2">
            {isCompact ? (
              <Button variant="outline" className="gap-2" aria-expanded={filtersOpen} onClick={() => setFiltersOpen((open) => !open)}>
                <SlidersHorizontal className="h-4 w-4" />
                {t("filters")}
              </Button>
            ) : null}
            <div className="ml-auto flex items-center gap-1">
              <HideValuesToggle />
              <RefreshAllButton isRefreshing={isRefreshing || isSummaryFetching} onRefresh={handleRefresh} />
              <LoadingButton
                variant="outline"
                className="gap-2"
                onClick={handleExportCsv}
                isLoading={isExporting}
                loadingText={t("exporting")}
                disabled={totalRecords === 0}
              >
                <Download className="h-4 w-4" />
                {/* Em telas estreitas fica só o ícone; o nome continua para leitor de tela. */}
                <span className="max-sm:sr-only">{t("exportCsv")}</span>
              </LoadingButton>
            </div>
          </div>

          {!isCompact || filtersOpen ? (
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
          ) : null}
        </div>

        {listError ? (
          <ErrorStateCard message={getErrorMessage(listError, t("loadError"))} onRetry={() => void refetchList()} className="min-h-40" />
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
    </div>
  );
};

export default TransactionsList;
