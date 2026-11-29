import { dayKey, dueStatus, formatDayLabel, shortDate } from "@/helper/relative-date";
import { paceDay, spendingPace } from "@/helper/spending-pace";
import type { TransactionResponse } from "@/helper/transaction";
import i18n from "@/i18n";

const today = new Date(2026, 10, 29, 22, 30); // domingo, 29/11/2026

describe("datas como a pessoa fala", () => {
  it("diz hoje, ontem e o dia da semana", () => {
    expect(formatDayLabel("2026-11-29T00:00:00", today, i18n.t, "pt-BR")).toBe("Hoje");
    expect(formatDayLabel("2026-11-28", today, i18n.t, "pt-BR")).toBe("Ontem");
    expect(formatDayLabel("2026-11-27T00:00:00", today, i18n.t, "pt-BR")).toBe("Sex, 27 nov");
    expect(formatDayLabel("2025-11-27", today, i18n.t, "pt-BR")).toBe("Qui, 27 nov 2025");
    expect(shortDate("2026-11-05", "pt-BR")).toBe("5 nov");
    expect(dayKey("2026-11-05T13:00:00")).toBe("2026-11-05");
  });

  it("diz quando a conta vence ou venceu", () => {
    const status = (date: string) => dueStatus(date, today);

    expect(status("2026-11-29")).toEqual({ key: "dueToday", overdue: false, day: 29 });
    expect(status("2026-11-28")).toEqual({ key: "dueYesterday", overdue: true, day: 28 });
    expect(status("2026-11-05")).toEqual({ key: "overdueOn", overdue: true, day: 5 });
    expect(status("2026-11-30")).toEqual({ key: "dueTomorrow", overdue: false, day: 30 });
    expect(status("2026-12-07")).toEqual({ key: "dueOn", overdue: false, day: 7 });
  });
});

function expense(competenceDate: string, amount: number): TransactionResponse {
  return { id: amount, name: "x", description: "", amount, recurrence: "Não", typeTransaction: 1, competenceDate, contact: {}, category: {} };
}

describe("ritmo de gastos", () => {
  it("compara o acumulado até o mesmo dia do mês anterior", () => {
    const pace = spendingPace(
      [expense("2026-11-02", 100), expense("2026-11-20", 50), expense("2026-11-30", 999)],
      [expense("2026-10-02", 120), expense("2026-10-10", 80), expense("2026-10-31", 500)],
      29,
    )!;

    expect(pace.current).toHaveLength(29);
    expect(pace.current[0]).toBe(0);
    expect(pace.current[28]).toBe(150);
    expect(pace.previous[28]).toBe(200);
    expect(pace.difference).toBe(-50);
  });

  it("sem gastos no mês anterior não há o que comparar", () => {
    expect(spendingPace([expense("2026-11-02", 100)], [], 10)).toBeNull();
  });

  it("no mês corrente vai até hoje; nos outros, até o fim", () => {
    expect(paceDay(11, 2026, today)).toBe(29);
    expect(paceDay(10, 2026, today)).toBe(31);
    expect(paceDay(2, 2026, today)).toBe(28);
  });
});
