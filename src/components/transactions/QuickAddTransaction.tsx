import { TransactionFormDialog } from "@/components/transactions/TransactionFormDialog";
import { TRANSACTION_CATEGORY_OPTIONS } from "@/constants/transaction-categories";
import { useContactsQuery } from "@/hooks/contact/use-contacts-query";
import { useTransaction } from "@/hooks/transaction/use-create-transaction";
import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";

/** O botão "+" da barra inferior: lança uma transação de qualquer tela. */
export function QuickAddTransaction() {
  const { t } = useTranslation("transactions");
  const { submitTransaction, onOpenChange, transactionDefaults, editingTransaction, isDialogOpen } = useTransaction();
  const { contacts, refetch } = useContactsQuery();

  return (
    <TransactionFormDialog
      trigger={
        <button
          type="button"
          data-tour="new-transaction"
          aria-label={t("newTransaction")}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground"
        >
          <Plus className="h-6 w-6" />
        </button>
      }
      open={isDialogOpen}
      onOpenChange={onOpenChange}
      onPrepareNew={() => void refetch()}
      onSubmit={submitTransaction}
      contacts={contacts}
      editingTransaction={Boolean(editingTransaction)}
      defaultValues={transactionDefaults}
      categoryOptions={TRANSACTION_CATEGORY_OPTIONS}
    />
  );
}
