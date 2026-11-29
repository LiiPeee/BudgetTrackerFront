import { dayKey } from "@/helper/relative-date";
import type { TransactionResponse } from "@/helper/transaction";

export type SpendingPace = {
  /** Gasto acumulado em cada dia, do dia 1 até o dia comparado. */
  current: number[];
  previous: number[];
  /** Quanto se gastou a mais (positivo) ou a menos que no mês anterior, até o mesmo dia. */
  difference: number;
};

function cumulative(expenses: TransactionResponse[], upToDay: number): number[] {
  const perDay = new Array<number>(upToDay).fill(0);
  for (const transaction of expenses) {
    const day = Number(dayKey(transaction.competenceDate ?? transaction.createdDate).slice(8, 10));
    if (day >= 1 && day <= upToDay) perDay[day - 1] += Math.round((Number(transaction.amount) || 0) * 100);
  }
  let total = 0;
  return perDay.map((cents) => (total += cents) / 100);
}

/** `null` quando o mês anterior não tem gastos: uma comparação com zero não diz nada. */
export function spendingPace(current: TransactionResponse[], previous: TransactionResponse[], upToDay: number): SpendingPace | null {
  if (previous.length === 0) return null;

  const now = cumulative(current, upToDay);
  const before = cumulative(previous, upToDay);
  return { current: now, previous: before, difference: Math.round((now[upToDay - 1] - before[upToDay - 1]) * 100) / 100 };
}

/** Até que dia comparar: hoje no mês corrente, o último dia nos demais. */
export function paceDay(month: number, year: number, today: Date): number {
  if (today.getFullYear() === year && today.getMonth() === month - 1) return today.getDate();
  return new Date(year, month, 0).getDate();
}
