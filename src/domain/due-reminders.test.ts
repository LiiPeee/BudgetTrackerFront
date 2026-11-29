import { type Due, MAX_REMINDERS, planDueReminders } from "./due-reminders";

const now = new Date(2026, 11, 10, 12, 0); // 10/12/2026 ao meio-dia

const due = (id: number, dueDate: string, extra: Partial<Due> = {}): Due => ({
  id,
  name: `conta ${id}`,
  dueDate,
  paid: false,
  isExpense: true,
  ...extra,
});

describe("lembretes de vencimento", () => {
  it("avisa na véspera às 9h", () => {
    const [reminder] = planDueReminders([due(1, "2026-12-15T00:00:00")], now);
    expect(reminder.at).toEqual(new Date(2026, 11, 14, 9));
    expect(reminder.daysBefore).toBe(1);
  });

  it("véspera que já passou: avisa no próprio dia", () => {
    const [reminder] = planDueReminders([due(1, "2026-12-11T00:00:00")], new Date(2026, 11, 10, 12));
    expect(reminder.at).toEqual(new Date(2026, 11, 11, 9));
    expect(reminder.daysBefore).toBe(0);
  });

  it("o dia 1º avisa no último dia do mês anterior", () => {
    const [reminder] = planDueReminders([due(1, "2027-01-01")], now);
    expect(reminder.at).toEqual(new Date(2026, 11, 31, 9));
  });

  it("ignora o que está pago, é receita, venceu ou não tem data", () => {
    const entries = [
      due(1, "2026-12-20", { paid: true }),
      due(2, "2026-12-20", { isExpense: false }),
      due(3, "2026-12-10"), // hoje, depois das 9h
      due(4, "2026-12-01"),
      due(5, ""),
    ];
    expect(planDueReminders(entries, now)).toEqual([]);
  });

  it("fica com os mais próximos quando há muitos", () => {
    const entries = Array.from({ length: MAX_REMINDERS + 5 }, (_, i) => due(i, "2027-03-10"));
    entries.push(due(999, "2026-12-20"));

    const reminders = planDueReminders(entries, now);

    expect(reminders).toHaveLength(MAX_REMINDERS);
    expect(reminders[0].id).toBe(999);
  });
});
