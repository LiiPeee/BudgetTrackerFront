// Regra pura: quando lembrar de cada conta a pagar.

export type Due = { id: number; name: string; dueDate: string; paid: boolean; isExpense: boolean };
export type DueReminder = { id: number; name: string; at: Date; daysBefore: 0 | 1 };

export const REMINDER_HOUR = 9;
// O Android limita os alarmes por app; os mais próximos são os que importam.
export const MAX_REMINDERS = 60;

/** A data vem como "2026-12-05T00:00:00": vale o dia escrito, sem converter fuso. */
function atNineOn(dueDate: string, daysBefore: number): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dueDate);
  if (!match) return null;
  const [, year, month, day] = match.map(Number);
  return new Date(year, month - 1, day - daysBefore, REMINDER_HOUR);
}

/**
 * Despesa em aberto: um aviso na véspera às 9h; se a véspera já passou, no próprio dia; se nem
 * isso, nada.
 */
export function planDueReminders(entries: Due[], now: Date): DueReminder[] {
  const reminders: DueReminder[] = [];

  for (const { id, name, dueDate, paid, isExpense } of entries) {
    if (paid || !isExpense) continue;

    for (const daysBefore of [1, 0] as const) {
      const at = atNineOn(dueDate, daysBefore);
      if (at && at > now) {
        reminders.push({ id, name, at, daysBefore });
        break;
      }
    }
  }

  return reminders.sort((a, b) => a.at.getTime() - b.at.getTime()).slice(0, MAX_REMINDERS);
}
