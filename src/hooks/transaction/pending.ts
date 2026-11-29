import type { TransactionResponse } from "@/helper/transaction";

const dueDate = (transaction: TransactionResponse) => String(transaction.competenceDate ?? transaction.createdDate ?? "");

/** Despesas ainda não pagas, a que vence primeiro na frente. */
export function pendingExpenses(transactions: TransactionResponse[]): TransactionResponse[] {
  return transactions.filter((transaction) => transaction.paid === false).sort((left, right) => dueDate(left).localeCompare(dueDate(right)));
}
