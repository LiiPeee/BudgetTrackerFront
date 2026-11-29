import { planDueReminders } from "@/domain/due-reminders";
import { TRANSACTION_TYPE, type TransactionResponse } from "@/helper/transaction";
import i18n from "@/i18n";
import { fetchAllPages } from "@/lib/paginate";
import { getAccessToken } from "@/lib/token-store";
import { platform } from "@/platform";
import { getTransactionsByPaidPaged } from "@/services/transaction";
import type { QueryClient } from "@tanstack/react-query";

// Preferência deste aparelho.
const KEY = "dueReminders";
const DEBOUNCE_MS = 2_000;

export const areRemindersEnabled = (): boolean => localStorage.getItem(KEY) === "true";

/** Contas em aberto deste mês e do próximo. */
async function openEntries(now: Date) {
  const months = [0, 1].map((offset) => new Date(now.getFullYear(), now.getMonth() + offset, 1));
  const pages = await Promise.all(
    months.map((date) =>
      fetchAllPages<TransactionResponse>((page) => getTransactionsByPaidPaged(false, date.getMonth() + 1, date.getFullYear(), page)),
    ),
  );
  return pages.flat();
}

/** Refaz a agenda a partir do que está no servidor: o que foi pago ou excluído sai dela. */
export async function syncReminders(now = new Date()): Promise<void> {
  const wanted = () => areRemindersEnabled() && Boolean(getAccessToken());
  if (!wanted()) return;

  const entries = (await openEntries(now)).map((transaction) => ({
    id: transaction.id,
    name: transaction.name ?? "",
    dueDate: transaction.competenceDate ?? "",
    paid: Boolean(transaction.paid),
    isExpense: transaction.typeTransaction === TRANSACTION_TYPE.EXPENSE,
  }));

  // Enquanto a consulta rodava, a pessoa pode ter desligado os lembretes ou saído da conta.
  if (!wanted()) return;

  // Só o nome: a notificação aparece na tela de bloqueio, então o valor fica no app.
  await platform.reminders.replaceAll(
    planDueReminders(entries, now).map(({ id, name, at, daysBefore }) => ({
      id,
      at,
      title: i18n.t(daysBefore === 1 ? "reminderTomorrow" : "reminderToday"),
      body: name,
    })),
  );
}

export async function setRemindersEnabled(enabled: boolean): Promise<boolean> {
  if (enabled && !(await platform.reminders.requestPermission())) return false;

  if (enabled) localStorage.setItem(KEY, "true");
  else localStorage.removeItem(KEY);

  // A agenda é montada em segundo plano: a escolha não depende da rede. Se falhar agora, a próxima
  // mudança nas transações tenta de novo.
  if (enabled) void syncReminders().catch(() => undefined);
  else await platform.reminders.replaceAll([]);
  return true;
}

/**
 * Sincroniza quando as transações são consultadas pela primeira vez (abrir o app, entrar) ou
 * invalidadas (criar, editar, pagar, excluir). Falha, por falta de rede por exemplo, não aparece
 * para o usuário: a próxima mudança tenta de novo.
 */
export function startReminderSync(queryClient: QueryClient): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;

  const unsubscribe = queryClient.getQueryCache().subscribe((event) => {
    const relevant = event.type === "added" || (event.type === "updated" && event.action.type === "invalidate");
    if (!relevant || event.query.queryKey[0] !== "transactions") return;

    clearTimeout(timer);
    timer = setTimeout(() => void syncReminders().catch(() => undefined), DEBOUNCE_MS);
  });

  return () => {
    clearTimeout(timer);
    unsubscribe();
  };
}
