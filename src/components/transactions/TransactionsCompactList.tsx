import { CategoryIcon } from "@/components/category/CategoryIcon";
import { RowActions, SignedAmount, type TransactionActions } from "@/components/transactions/transaction-parts";
import { TableLoadingState } from "@/components/ui/async-state";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { getCategoryLabel } from "@/helper/category";
import { dayKey, formatDayLabel } from "@/helper/relative-date";
import type { TransactionResponse } from "@/helper/transaction";
import { formatSigned, signedValue, sortByDateDescending } from "@/helper/transaction-amount";
import { cn } from "@/helper/utils";
import { Fragment, useState } from "react";
import { useTranslation } from "react-i18next";

type TransactionsCompactListProps = TransactionActions & {
  transactions: TransactionResponse[];
  isLoading?: boolean;
  /** O que dizer quando não há nada para listar. */
  emptyMessage: string;
  today?: Date;
};

const dayOf = (transaction: TransactionResponse) => dayKey(transaction.competenceDate ?? transaction.createdDate);
const META = "order-5 text-[13px] text-muted-foreground before:mr-1 before:content-['·']";

/**
 * Lista do celular, agrupada por dia. Continua sendo uma tabela para leitor de tela: o que não
 * aparece fica só para ele, e as ações surgem ao tocar na linha.
 */
export function TransactionsCompactList({ transactions, isLoading, emptyMessage, today = new Date(), ...actions }: TransactionsCompactListProps) {
  const { t, i18n } = useTranslation("transactions");
  const [openId, setOpenId] = useState<number | null>(null);

  if (isLoading && transactions.length === 0) return <TableLoadingState columns={2} rows={6} />;
  if (transactions.length === 0) return <p className="px-4 py-10 text-center text-sm text-muted-foreground">{emptyMessage}</p>;

  const sorted = sortByDateDescending(transactions);
  const dayTotals = new Map<string, number>();
  for (const item of sorted) dayTotals.set(dayOf(item), (dayTotals.get(dayOf(item)) ?? 0) + Math.round(signedValue(item) * 100));

  return (
    <div className="[&>div]:overflow-visible [&>div]:rounded-none [&>div]:border-0">
      <Table role="table" className="block">
        <TableBody className="block">
          {sorted.map((transaction, index) => {
            const day = dayOf(transaction);
            const isOpen = openId === transaction.id;
            const name = transaction.name ?? "-";
            const installments = transaction.quantityOfInstallment;
            return (
              <Fragment key={transaction.id}>
                {index === 0 || day !== dayOf(sorted[index - 1]) ? (
                  <TableRow role="row" className="flex justify-between border-0 px-4 pb-1 pt-4 text-[13px] font-medium text-muted-foreground hover:bg-transparent">
                    <TableCell role="cell" colSpan={2} className="flex w-full justify-between p-0">
                      <span data-day>{day ? formatDayLabel(day, today, t, i18n.language) : "-"}</span>
                      <span className="tabular-nums">{formatSigned(dayTotals.get(day)! / 100)}</span>
                    </TableCell>
                  </TableRow>
                ) : null}
                <TableRow
                  role="row"
                  onClick={() => setOpenId(isOpen ? null : transaction.id)}
                  className="relative flex flex-wrap items-center gap-x-1.5 border-0 py-2 pl-[4.25rem] pr-4 after:order-3 after:basis-full after:content-['']"
                >
                  <TableCell role="cell" data-col="date" className="sr-only">
                    {day.split("-").reverse().join("/")}
                  </TableCell>
                  <TableCell role="cell" data-col="name" className="order-1 block min-w-0 flex-1 p-0">
                    <CategoryIcon name={transaction.category?.name} className="absolute left-4 top-2.5 h-10 w-10" />
                    <button type="button" data-row-toggle aria-expanded={isOpen} className="-my-2.5 block min-h-11 w-full truncate text-left">
                      {name}
                    </button>
                  </TableCell>
                  <TableCell role="cell" data-col="category" className="order-4 block p-0 text-[13px] text-muted-foreground">
                    {getCategoryLabel(transaction.category?.name)}
                  </TableCell>
                  <TableCell role="cell" data-col="contact" className={isOpen ? "order-7 block basis-full p-0 text-[13px] text-muted-foreground" : "sr-only"}>
                    {transaction.contact?.name ?? "-"}
                  </TableCell>
                  <TableCell role="cell" data-col="status" className={transaction.paid === false ? cn(META, "order-6 block p-0 text-amber-700 dark:text-amber-400") : "sr-only"}>
                    {transaction.paid === false ? t("statusOpen") : t("statusPaid")}
                  </TableCell>
                  <TableCell role="cell" data-col="installments" className={installments ? cn(META, "block p-0") : "sr-only"}>
                    {installments ?? "-"}
                  </TableCell>
                  <TableCell role="cell" data-col="amount" className="order-2 block p-0">
                    <SignedAmount transaction={transaction} />
                  </TableCell>
                  <TableCell role="cell" data-col="actions" className={isOpen ? "order-8 block basis-full p-0" : "hidden"} onClick={(event) => event.stopPropagation()}>
                    <RowActions transaction={transaction} {...actions} />
                  </TableCell>
                </TableRow>
              </Fragment>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
