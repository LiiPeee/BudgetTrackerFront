import { TableLoadingState } from "@/components/ui/async-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDeleteButton } from "@/components/ui/confirm-delete-button";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getCategoryLabel } from "@/helper/category";
import { formatDateOnly } from "@/helper/date";
import { TRANSACTION_TYPE, type TransactionResponse } from "@/helper/transaction";
import { cn, formatBRL, RECURRENCE_LABEL_KEY } from "@/helper/utils";
import { useIsCompact } from "@/hooks/use-is-compact";
import { CircleCheck, CircleX, Pencil, ReceiptText } from "lucide-react";
import { Fragment, useState } from "react";
import { useTranslation } from "react-i18next";

const COLUMNS = [
  "colDate",
  "colName",
  "colCategory",
  "colType",
  "colAmount",
  "colStatus",
  "colContactName",
  "colRecurrence",
  "colInstallments",
  "colActions",
] as const;

const dateKey = (transaction: TransactionResponse) => String(transaction.competenceDate ?? transaction.createdDate ?? "");

const sortByDateDescending = (transactions: TransactionResponse[]) => [...transactions].sort((left, right) => dateKey(right).localeCompare(dateKey(left)));

type TransactionsPaginatedTableProps = {
  transactions: TransactionResponse[];
  currentPage: number;
  totalPages: number;
  totalRecords: number;
  pageSize: number;
  isLoading?: boolean;
  onPageChange: (page: number) => void;
  onEdit: (transaction: TransactionResponse) => void;
  onDelete: (id: number) => void;
  onTogglePaid: (transaction: TransactionResponse) => void;
};

export function TransactionsPaginatedTable({
  transactions,
  currentPage,
  totalPages,
  totalRecords,
  isLoading = false,
  onPageChange,
  onEdit,
  onDelete,
  onTogglePaid,
}: TransactionsPaginatedTableProps) {
  const { t } = useTranslation("transactions");
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const isCompact = useIsCompact();

  /**
   * Uma linha, com as mesmas células nas duas larguras. No celular ela vira duas linhas de texto
   * (nome e valor; categoria, parcela e situação); o resto fica só para leitor de tela, e as ações
   * aparecem ao tocar.
   */
  function renderRow(transaction: TransactionResponse, date: string) {
    const isExpense = transaction.typeTransaction === TRANSACTION_TYPE.EXPENSE;
    const isOpen = expandedId === transaction.id;
    const name = transaction.name ?? "-";
    const cell = (compact: string, desktop = "") => (isCompact ? cn("block p-0", compact) : cn("whitespace-nowrap px-2 py-2.5", desktop));
    const detail = "order-5 text-xs text-muted-foreground before:mr-1 before:content-['·']";

    return (
      <TableRow
        role="row"
        onClick={isCompact ? () => setExpandedId(isOpen ? null : transaction.id) : undefined}
        className={
          isCompact ? "relative flex flex-wrap items-center gap-x-1.5 px-4 py-2 after:order-3 after:basis-full after:content-['']" : undefined
        }
      >
        <TableCell role="cell" data-label={t("colDate")} className={cell("sr-only")}>
          {date}
        </TableCell>
        <TableCell role="cell" data-label={t("colName")} className={cell("order-1 min-w-0 flex-1", "max-w-40 truncate font-medium")}>
          {isCompact ? (
            <button type="button" data-row-toggle aria-expanded={isOpen} className="-my-2 block min-h-11 w-full truncate text-left text-sm font-medium">
              {name}
            </button>
          ) : (
            name
          )}
        </TableCell>
        <TableCell role="cell" data-label={t("colCategory")} className={cell("order-4 text-xs text-muted-foreground")}>
          {getCategoryLabel(transaction.category?.name)}
        </TableCell>
        <TableCell role="cell" data-label={t("colType")} className={cell("sr-only", "text-muted-foreground")}>
          {isExpense ? t("typeExpense") : transaction.typeTransaction === TRANSACTION_TYPE.INCOME ? t("typeIncome") : "-"}
        </TableCell>
        <TableCell
          role="cell"
          data-label={t("colAmount")}
          className={cn(cell("order-2 text-sm", "text-right"), "font-semibold tabular-nums", isExpense ? "text-destructive" : "text-success")}
        >
          {formatBRL(Number(transaction.amount) || 0)}
        </TableCell>
        <TableCell
          role="cell"
          data-label={t("colStatus")}
          data-status={transaction.paid ? t("statusPaid") : t("statusOpen")}
          className={cell(cn(detail, "order-6 after:content-[attr(data-status)]"))}
        >
          <span className={isCompact ? "sr-only" : undefined}>{transaction.paid === true ? t("yes") : transaction.paid === false ? t("no") : "-"}</span>
        </TableCell>
        <TableCell role="cell" data-label={t("colContactName")} className={cell(isOpen ? "order-7 basis-full text-xs text-muted-foreground" : "sr-only", "max-w-32 truncate")}>
          {transaction.contact?.name ?? "-"}
        </TableCell>
        <TableCell role="cell" data-label={t("colRecurrence")} className={cell("sr-only", "text-muted-foreground")}>
          {transaction.recurrence && RECURRENCE_LABEL_KEY[transaction.recurrence as keyof typeof RECURRENCE_LABEL_KEY]
            ? t(`recLabel.${RECURRENCE_LABEL_KEY[transaction.recurrence as keyof typeof RECURRENCE_LABEL_KEY]}`)
            : (transaction.recurrence ?? "-")}
        </TableCell>
        <TableCell role="cell" data-label={t("colInstallments")} className={cell(transaction.quantityOfInstallment ? detail : "sr-only", "text-muted-foreground")}>
          {transaction.quantityOfInstallment ?? "-"}
        </TableCell>
        <TableCell
          role="cell"
          data-label={t("colActions")}
          className={cell(isOpen ? "order-8 basis-full" : "hidden", "text-right")}
          onClick={(event) => event.stopPropagation()}
        >
          <div className="flex justify-end gap-1">
            <Button
              variant="ghost"
              size="icon"
              aria-label={transaction.paid === true ? t("markUnpaidAria") : t("markPaidAria")}
              onClick={() => onTogglePaid(transaction)}
            >
              {transaction.paid === true ? <CircleX className="w-4 h-4 text-destructive" /> : <CircleCheck className="w-4 h-4 text-success" />}
            </Button>
            <Button variant="ghost" size="icon" aria-label={t("editAria")} onClick={() => onEdit(transaction)}>
              <Pencil className="w-4 h-4" />
            </Button>
            <ConfirmDeleteButton
              label={t("deleteAria")}
              title={t("confirmDeleteTitle")}
              description={t("confirmDeleteDescription", { name: transaction.name ?? "" })}
              onConfirm={() => onDelete(transaction.id)}
            />
          </div>
        </TableCell>
      </TableRow>
    );
  }

  return (
    <Card className="overflow-hidden">
      <CardHeader className={isCompact ? "pb-2" : undefined}>
        <CardTitle>{t("tableTitle")} ({totalRecords})</CardTitle>
      </CardHeader>

      <CardContent className={isCompact ? "p-0 [&>div:first-child]:rounded-none [&>div:first-child]:border-x-0" : undefined}>
        {isLoading && transactions.length === 0 ? (
          <TableLoadingState columns={isCompact ? 2 : COLUMNS.length} rows={8} />
        ) : (
          <Table role="table" className={isCompact ? "block" : "table-auto"}>
            <TableHeader className={isCompact ? "hidden" : undefined}>
              <TableRow role="row">
                {COLUMNS.map((column) => (
                  <TableHead key={column} role="columnheader" className="whitespace-nowrap px-2 normal-case tracking-normal">
                    {t(column)}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>

            <TableBody className={isCompact ? "block" : undefined}>
              {transactions.length === 0 ? (
                <TableRow role="row" className={isCompact ? "block" : undefined}>
                  <TableCell role="cell" className={isCompact ? "block" : undefined} colSpan={COLUMNS.length}>
                    <div className="empty-state">
                      <ReceiptText className="w-6 h-6 text-muted-foreground" />
                      <p className="text-sm font-medium text-foreground">{t("emptyTitle")}</p>
                      <p className="text-xs text-muted-foreground">{t("emptySubtitle")}</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                sortByDateDescending(transactions).map((transaction, index, sorted) => {
                  const date = formatDateOnly(transaction.competenceDate ?? transaction.createdDate) || "-";
                  const startsDay = index === 0 || date !== (formatDateOnly(sorted[index - 1].competenceDate ?? sorted[index - 1].createdDate) || "-");
                  return (
                    <Fragment key={transaction.id}>
                      {isCompact && startsDay ? (
                        <TableRow role="row" className="block bg-muted hover:bg-muted">
                          <TableCell role="cell" colSpan={COLUMNS.length} className="block px-4 py-1.5 text-xs font-medium text-muted-foreground">
                            {date}
                          </TableCell>
                        </TableRow>
                      ) : null}
                      {renderRow(transaction, date)}
                    </Fragment>
                  );
                })
              )}
            </TableBody>
          </Table>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 max-md:px-4 max-md:pb-4">
          <div className="text-sm text-muted-foreground">
            {t("pagination", { current: currentPage, total: totalPages })}
            <span className="ml-2">({t("totalLabel", { value: totalRecords })})</span>
          </div>

          <Pagination>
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
