import { TRANSACTION_TYPE, type TransactionResponse } from "@/helper/transaction";

const dateKey = (transaction: TransactionResponse) => String(transaction.competenceDate ?? transaction.createdDate ?? "");

export const sortByDateDescending = (transactions: TransactionResponse[]) => [...transactions].sort((left, right) => dateKey(right).localeCompare(dateKey(left)));

/** Positivo para entrada, negativo para despesa. */
export function signedValue(transaction: TransactionResponse): number {
  const amount = Number(transaction.amount) || 0;
  return transaction.typeTransaction === TRANSACTION_TYPE.EXPENSE ? -amount : amount;
}

const decimals = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** "84,00", sem sinal nem moeda. */
export const formatDecimals = (value: number) => decimals.format(Math.abs(value));

export const signOf = (value: number) => (value < 0 ? "−" : "+");

export const formatSigned = (value: number) => `${signOf(value)}${formatDecimals(value)}`;
