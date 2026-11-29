import type { TransactionResponse } from "@/helper/transaction";
import { RECURRENCE_LABEL_KEY } from "@/helper/utils";
import { useTranslation } from "react-i18next";

/** Rótulo da recorrência, ou `null` quando não se repete. */
export function useRecurrenceLabel() {
  const { t } = useTranslation("transactions");
  return (transaction: TransactionResponse): string | null => {
    const value = transaction.recurrence;
    if (!value || value === "-" || value === "Não") return null;
    const key = RECURRENCE_LABEL_KEY[value as keyof typeof RECURRENCE_LABEL_KEY];
    return key ? t(`recLabel.${key}`) : value;
  };
}
