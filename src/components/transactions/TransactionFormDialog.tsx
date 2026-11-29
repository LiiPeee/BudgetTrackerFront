import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useDiscardGuard } from "@/components/ui/use-discard-guard";
import { Form } from "@/components/ui/form";
import { FormSelectField } from "@/components/ui/form-select-field";
import { FormTextField } from "@/components/ui/form-text-field";
import { LoadingButton } from "@/components/ui/loading-button";
import { toCategoryKey } from "@/helper/category";
import type { Contact } from "@/helper/contact";
import { formatBRL, getMonthNames } from "@/helper/utils";
import { getInstallmentSummary, newTransactionFormSchema, type TransactionForm, transactionFormSchema } from "@/helper/transaction";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { type ReactNode, useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";

type TransactionFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPrepareNew: () => void;
  onSubmit: (data: TransactionForm) => Promise<void> | void;
  contacts: Contact[];
  editingTransaction: boolean;
  defaultValues: TransactionForm;
  categoryOptions: readonly string[];
  /** Botão que abre o formulário; `null` quando a tela só o usa para editar. */
  trigger?: ReactNode;
};

export function TransactionFormDialog({
  open,
  onOpenChange,
  onPrepareNew,
  onSubmit,
  contacts,
  editingTransaction,
  defaultValues,
  categoryOptions,
  trigger,
}: TransactionFormDialogProps) {
  const { t, i18n } = useTranslation("transactions");
  const form = useForm<TransactionForm>({
    resolver: zodResolver(editingTransaction ? transactionFormSchema : newTransactionFormSchema),
    defaultValues,
  });
  const { isSubmitting } = form.formState;

  const [amount, numberOfInstallment] = useWatch({ control: form.control, name: ["amount", "numberOfInstallment"] });
  // Na edição altera-se um lançamento só, então não há total de parcelamento.
  const installmentSummary = editingTransaction ? null : getInstallmentSummary(amount, numberOfInstallment);
  const isInstallment = !editingTransaction && Number(numberOfInstallment) > 1;

  // Qualquer parcelamento, mesmo de uma parcela, tem um mês de início a escolher.
  const hasInstallments = !editingTransaction && Number(numberOfInstallment) >= 1;
  const monthNames = getMonthNames(i18n.language);
  const currentMonth = new Date().getMonth();
  const firstInstallmentOptions = [
    { value: "current", label: t("firstInstallmentCurrent", { month: monthNames[currentMonth].toLowerCase() }) },
    { value: "next", label: t("firstInstallmentNext", { month: monthNames[(currentMonth + 1) % 12].toLowerCase() }) },
  ];

  const contactNames = contacts.map((contact) => contact.name ?? "");
  // Um contato excluído continua selecionável na transação que já o usa.
  if (editingTransaction && defaultValues.contactName && !contactNames.includes(defaultValues.contactName)) {
    contactNames.push(defaultValues.contactName);
  }

  useEffect(() => {
    if (open) form.reset(defaultValues);
  }, [open, defaultValues, form]);

  const { handleOpenChange, confirmation } = useDiscardGuard({
    isDirty: form.formState.isDirty,
    isSubmitting,
    onOpenChange,
  });

  return (
    <>
      <Dialog open={open} onOpenChange={handleOpenChange}>
        {trigger === null ? null : (
          <DialogTrigger asChild onClick={onPrepareNew}>
            {trigger ?? (
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                {t("newTransaction")}
              </Button>
            )}
          </DialogTrigger>
        )}

        <DialogContent className="border-border bg-card">
          <DialogHeader>
            <DialogTitle>{editingTransaction ? t("editTransaction") : t("newTransaction")}</DialogTitle>
            <DialogDescription>
              {editingTransaction ? t("editDescription") : t("newDescription")}
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormTextField control={form.control} name="transactionName" label={t("fieldName")} placeholder={t("fieldNamePlaceholder")} />
              <FormTextField control={form.control} name="description" label={t("fieldDescription")} placeholder={t("fieldDescriptionPlaceholder")} />

              <FormSelectField
                control={form.control}
                name="paid"
                label={t("fieldPaid")}
                placeholder={t("select")}
                options={[
                  { value: "Sim", label: t("yes") },
                  { value: "Não", label: t("no") },
                ]}
              />

              <FormSelectField
                control={form.control}
                name="contactName"
                label={t("fieldContact")}
                placeholder={t("select")}
                options={contactNames.map((name) => ({ value: name, label: name }))}
              />

              {!editingTransaction && (
                <>
                  <FormTextField control={form.control} name="numberOfInstallment" inputMode="numeric" label={t("fieldInstallments")} placeholder={t("fieldInstallmentsPlaceholder")} />
                  <FormTextField control={form.control} name="dateOfInstallment" inputMode="numeric" label={t("fieldInstallmentDate")} placeholder={t("fieldInstallmentDatePlaceholder")} />
                  {hasInstallments && (
                    <FormSelectField control={form.control} name="firstInstallment" label={t("fieldFirstInstallment")} options={firstInstallmentOptions} />
                  )}
                </>
              )}

              <FormSelectField
                control={form.control}
                name="recurrence"
                label={t("fieldRecurrence")}
                placeholder={t("selectShort")}
                options={[
                  { value: "NONE", label: t("recurrenceNone") },
                  { value: "DAILY", label: t("recurrenceDaily") },
                  { value: "BIWEEKLY", label: t("recurrenceBiweekly") },
                  { value: "MONTHLY", label: t("recurrenceMonthly") },
                  { value: "OCCASIONALLY", label: t("recurrenceOccasionally") },
                ]}
              />

              <FormTextField control={form.control} name="amount" label={t(isInstallment ? "fieldInstallmentAmount" : "fieldAmount")} type="number" step="0.01" placeholder={t("fieldAmountPlaceholder")} />

              {installmentSummary && (
                <p role="status" className="-mt-2 text-sm font-medium text-muted-foreground">
                  {t("installmentTotal", {
                    installments: installmentSummary.installments,
                    amount: formatBRL(installmentSummary.amount),
                    total: formatBRL(installmentSummary.total),
                  })}
                </p>
              )}

              <FormSelectField
                control={form.control}
                name="type"
                label={t("fieldType")}
                placeholder={t("select")}
                options={[
                  { value: "Income", label: t("typeIncome") },
                  { value: "Expense", label: t("typeExpense") },
                ]}
              />

              <FormSelectField
                control={form.control}
                name="category"
                label={t("fieldCategory")}
                placeholder={t("fieldCategoryPlaceholder")}
                options={categoryOptions.map((category) => ({ value: category, label: t(`categories.${toCategoryKey(category)}`) }))}
              />

              <FormTextField control={form.control} name="subCategory" label={t("fieldSubCategory")} placeholder={t("fieldSubCategoryPlaceholder")} />

              <LoadingButton type="submit" className="w-full" isLoading={isSubmitting} loadingText={t("saving")}>
                {editingTransaction ? t("update") : t("create")}
              </LoadingButton>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      {confirmation}
    </>
  );
}
