import { formatDateOnly } from "@/helper/date";
import type { TransactionResponse } from "@/helper/transaction";
import { formatBRLMasked } from "@/helper/utils";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

const SHOWN = 5;

/** O que ainda falta pagar no mês. */
export function PendingList({ transactions, isHidden }: { transactions: TransactionResponse[]; isHidden: boolean }) {
  const { t } = useTranslation("dashboard");

  if (transactions.length === 0) return <p className="py-6 text-center text-sm text-muted-foreground">{t("nothingToPay")}</p>;

  return (
    <>
      <ul className="divide-y divide-border">
        {transactions.slice(0, SHOWN).map((transaction) => (
          <li key={transaction.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
            <span className="min-w-0">
              <span className="block truncate font-medium">{transaction.name ?? "-"}</span>
              <span className="text-xs text-muted-foreground">{formatDateOnly(transaction.competenceDate ?? transaction.createdDate)}</span>
            </span>
            <span className="shrink-0 tabular-nums">{formatBRLMasked(Number(transaction.amount) || 0, isHidden)}</span>
          </li>
        ))}
      </ul>
      {transactions.length > SHOWN ? (
        <Link to="/transactions-list" className="mt-2 flex min-h-11 items-center justify-center text-sm font-medium text-primary">
          {t("seeAll")} ({transactions.length})
        </Link>
      ) : null}
    </>
  );
}
