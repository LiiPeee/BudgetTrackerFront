import { CategoryIcon } from "@/components/category/CategoryIcon";
import { RowActions, SignedAmount, type TransactionActions } from "@/components/transactions/transaction-parts";
import { TableLoadingState } from "@/components/ui/async-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getCategoryLabel } from "@/helper/category";
import { shortDate } from "@/helper/relative-date";
import type { TransactionResponse } from "@/helper/transaction";
import { sortByDateDescending } from "@/helper/transaction-amount";
import { useRecurrenceLabel } from "@/hooks/transaction/use-recurrence-label";
import { ReceiptText } from "lucide-react";
import { useTranslation } from "react-i18next";

const COLUMNS = [
  ["date", "colDate"],
  ["name", "colName"],
  ["category", "colCategory"],
  ["contact", "colContactName"],
  ["status", "colStatus"],
  ["amount", "colAmount"],
  ["actions", "colActions"],
] as const;

type TransactionsPaginatedTableProps = TransactionActions & {
  transactions: TransactionResponse[];
  currentPage: number;
  totalPages: number;
  totalRecords: number;
  pageSize: number;
  isLoading?: boolean;
  onPageChange: (page: number) => void;
};

/** Tabela do computador. As ações aparecem ao passar o mouse ou ao chegar nelas pelo teclado. */
export function TransactionsPaginatedTable({
  transactions,
  currentPage,
  totalPages,
  totalRecords,
  isLoading = false,
  onPageChange,
  ...actions
}: TransactionsPaginatedTableProps) {
  const { t, i18n } = useTranslation("transactions");
  const recurrenceLabel = useRecurrenceLabel();

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-3">
        <CardTitle>
          {t("tableTitle")} ({totalRecords})
        </CardTitle>
      </CardHeader>

      <CardContent className="px-0 pb-0 [&>div:first-child]:rounded-none [&>div:first-child]:border-x-0 [&>div:first-child]:border-b-0 md:px-0 md:pb-0">
        {isLoading && transactions.length === 0 ? (
          <TableLoadingState columns={COLUMNS.length} rows={8} />
        ) : (
          <Table role="table">
            <TableHeader className="sr-only">
              <TableRow role="row">
                {COLUMNS.map(([column, label]) => (
                  <TableHead key={column} role="columnheader">
                    {t(label)}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>

            <TableBody>
              {transactions.length === 0 ? (
                <TableRow role="row">
                  <TableCell role="cell" colSpan={COLUMNS.length}>
                    <div className="empty-state">
                      <ReceiptText className="h-6 w-6 text-muted-foreground" />
                      <p className="text-sm font-medium text-foreground">{t("emptyTitle")}</p>
                      <p className="text-xs text-muted-foreground">{t("emptySubtitle")}</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                sortByDateDescending(transactions).map((transaction) => {
                  const date = transaction.competenceDate ?? transaction.createdDate;
                  const details = [transaction.quantityOfInstallment, recurrenceLabel(transaction)].filter(Boolean).join(" · ");
                  const cell = "px-3 py-2.5";
                  return (
                    <TableRow key={transaction.id} role="row" className="group">
                      <TableCell role="cell" data-col="date" className={`${cell} w-20 whitespace-nowrap pl-5 text-[13px] text-muted-foreground`}>
                        {shortDate(date, i18n.language)}
                      </TableCell>
                      <TableCell role="cell" data-col="name" className={`${cell} max-w-64`}>
                        <span className="flex items-center gap-3">
                          <CategoryIcon name={transaction.category?.name} className="h-8 w-8" />
                          <span data-name className="min-w-0 truncate font-medium">{transaction.name ?? "-"}</span>
                          {details ? <span className="whitespace-nowrap text-[13px] text-muted-foreground">{details}</span> : null}
                        </span>
                      </TableCell>
                      <TableCell role="cell" data-col="category" className={cell}>
                        {getCategoryLabel(transaction.category?.name)}
                      </TableCell>
                      <TableCell role="cell" data-col="contact" className={`${cell} max-w-40 truncate text-muted-foreground`}>
                        {transaction.contact?.name ?? "-"}
                      </TableCell>
                      <TableCell role="cell" data-col="status" className={`${cell} whitespace-nowrap text-[13px] text-amber-700 dark:text-amber-400`}>
                        {transaction.paid === false ? t("statusOpen") : <span className="sr-only">{t("statusPaid")}</span>}
                      </TableCell>
                      <TableCell role="cell" data-col="amount" className={`${cell} whitespace-nowrap text-right`}>
                        <SignedAmount transaction={transaction} />
                      </TableCell>
                      <TableCell role="cell" data-col="actions" className="w-36 py-0 pl-1 pr-3">
                        <div className="opacity-0 focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100">
                          <RowActions transaction={transaction} {...actions} />
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border px-5 py-3">
          <div className="text-sm text-muted-foreground">
            {t("pagination", { current: currentPage, total: totalPages })}
            <span className="ml-2">({t("totalLabel", { value: totalRecords })})</span>
          </div>

          <Pagination className="mx-0 w-auto">
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  aria-disabled={currentPage === 1}
                  className={currentPage === 1 ? "pointer-events-none opacity-50" : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    onPageChange(Math.max(1, currentPage - 1));
                  }}
                />
              </PaginationItem>

              {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
                <PaginationItem key={page}>
                  <PaginationLink
                    href="#"
                    isActive={page === currentPage}
                    onClick={(event) => {
                      event.preventDefault();
                      onPageChange(page);
                    }}
                  >
                    {page}
                  </PaginationLink>
                </PaginationItem>
              ))}

              <PaginationItem>
                <PaginationNext
                  href="#"
                  aria-disabled={currentPage === totalPages}
                  className={currentPage === totalPages ? "pointer-events-none opacity-50" : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    onPageChange(Math.min(totalPages, currentPage + 1));
                  }}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      </CardContent>
    </Card>
  );
}
