// Pedaços comuns à tabela do computador e à lista do celular.
import { Button } from "@/components/ui/button";
import { ConfirmDeleteButton } from "@/components/ui/confirm-delete-button";
import { TRANSACTION_TYPE, type TransactionResponse } from "@/helper/transaction";
import { formatDecimals, signedValue, signOf } from "@/helper/transaction-amount";
import { cn } from "@/helper/utils";
import { CircleCheck, CircleX, Pencil } from "lucide-react";
import { useTranslation } from "react-i18next";

export type TransactionActions = {
  onEdit: (transaction: TransactionResponse) => void;
  onDelete: (id: number) => void;
  onTogglePaid: (transaction: TransactionResponse) => void;
};

/** "−84,00" na tela; o leitor de tela também ouve se é despesa ou receita, e a moeda. */
export function SignedAmount({ transaction, className }: { transaction: TransactionResponse; className?: string }) {
  const { t } = useTranslation("transactions");
  const value = signedValue(transaction);
  const isExpense = transaction.typeTransaction === TRANSACTION_TYPE.EXPENSE;

  return (
    <span className={cn("font-medium tabular-nums", !isExpense && "text-success", className)}>
      <span aria-hidden="true">{signOf(value)}</span>
      <span className="sr-only">{isExpense ? t("typeExpense") : t("typeIncome")} R$ </span>
      {formatDecimals(value)}
    </span>
  );
}

export function RowActions({ transaction, onEdit, onDelete, onTogglePaid }: TransactionActions & { transaction: TransactionResponse }) {
  const { t } = useTranslation("transactions");

  return (
    <div className="flex justify-end gap-1">
      <Button variant="ghost" size="icon" aria-label={transaction.paid === true ? t("markUnpaidAria") : t("markPaidAria")} onClick={() => onTogglePaid(transaction)}>
        {transaction.paid === true ? <CircleX className="h-4 w-4 text-destructive" /> : <CircleCheck className="h-4 w-4 text-success" />}
      </Button>
      <Button variant="ghost" size="icon" aria-label={t("editAria")} onClick={() => onEdit(transaction)}>
        <Pencil className="h-4 w-4" />
      </Button>
      <ConfirmDeleteButton
        label={t("deleteAria")}
        title={t("confirmDeleteTitle")}
        description={t("confirmDeleteDescription", { name: transaction.name ?? "" })}
        onConfirm={() => onDelete(transaction.id)}
      />
    </div>
  );
}
