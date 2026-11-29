import type { TFunction } from "i18next";

// As datas da API são só dia ("2026-11-29T00:00:00"): lidas como data local, sem conversão de fuso.
function parseDay(raw: string): Date {
  const [year, month, day] = raw.slice(0, 10).split("-").map(Number);
  return new Date(year, month - 1, day);
}

export const dayKey = (raw: string | null | undefined) => String(raw ?? "").slice(0, 10);

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

const daysFrom = (raw: string, today: Date) => Math.round((parseDay(raw).getTime() - startOfDay(today).getTime()) / 86_400_000);

const word = (date: Date, language: string, part: "weekday" | "month") => {
  const text = new Intl.DateTimeFormat(language, { [part]: "short" }).format(date).replace(".", "");
  return part === "weekday" ? text.charAt(0).toUpperCase() + text.slice(1) : text.toLowerCase();
};

/** "29 nov" */
export function shortDate(raw: string | null | undefined, language: string): string {
  if (!raw) return "-";
  const date = parseDay(raw);
  return `${date.getDate()} ${word(date, language, "month")}`;
}

/** "Hoje", "Ontem" ou "Sex, 27 nov" (com o ano quando não é o atual). */
export function formatDayLabel(raw: string, today: Date, t: TFunction, language: string): string {
  const diff = daysFrom(raw, today);
  if (diff === 0) return t("common:today");
  if (diff === -1) return t("common:yesterday");

  const date = parseDay(raw);
  const year = date.getFullYear() === today.getFullYear() ? "" : ` ${date.getFullYear()}`;
  return `${word(date, language, "weekday")}, ${shortDate(raw, language)}${year}`;
}

export type DueStatus = { key: "dueToday" | "dueTomorrow" | "dueOn" | "dueYesterday" | "overdueOn"; overdue: boolean; day: number };

export function dueStatus(raw: string, today: Date): DueStatus {
  const diff = daysFrom(raw, today);
  const key = diff === 0 ? "dueToday" : diff === 1 ? "dueTomorrow" : diff > 1 ? "dueOn" : diff === -1 ? "dueYesterday" : "overdueOn";
  return { key, overdue: diff < 0, day: parseDay(raw).getDate() };
}
