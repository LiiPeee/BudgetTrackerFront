import { clearAuth } from "@/lib/token-store";
import { platform, setPlatformAdapters } from "@/platform";
import type { Reminder } from "@/platform/ports/reminders";
import { getTransactionsByPaidPaged } from "@/services/transaction";
import { QueryClient } from "@tanstack/react-query";
import { setRemindersEnabled, startReminderSync, syncReminders } from "./reminder-sync";

vi.mock("@/services/transaction", () => ({ getTransactionsByPaidPaged: vi.fn() }));
vi.mock("@/lib/token-store", async () => {
  const actual = await vi.importActual<typeof import("@/lib/token-store")>("@/lib/token-store");
  return { ...actual, getAccessToken: () => "token" };
});

const original = platform.reminders;
const replaceAll = vi.fn(async (_reminders: Reminder[]) => undefined);
const requestPermission = vi.fn(async () => true);

const page = (items: object[]) => ({ pageNumber: 1, pageSize: 10, totalRecords: items.length, items }) as never;
const now = new Date(2026, 11, 10, 12);

describe("agenda de lembretes", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    requestPermission.mockResolvedValue(true);
    setPlatformAdapters({ reminders: { isAvailable: () => true, requestPermission, replaceAll } });
    vi.mocked(getTransactionsByPaidPaged).mockImplementation(async (_paid, month) =>
      page(month === 12 ? [{ id: 7, name: "Aluguel", amount: 1500, competenceDate: "2026-12-20T00:00:00", paid: false, typeTransaction: 1 }] : []),
    );
  });
  afterEach(() => {
    vi.useRealTimers();
    setPlatformAdapters({ reminders: original });
  });

  it("desligado, não consulta nem agenda nada", async () => {
    await syncReminders(now);
    expect(getTransactionsByPaidPaged).not.toHaveBeenCalled();
    expect(replaceAll).not.toHaveBeenCalled();
  });

  it("ligado, agenda com o nome e sem o valor", async () => {
    localStorage.setItem("dueReminders", "true");
    await syncReminders(now);

    expect(getTransactionsByPaidPaged).toHaveBeenCalledWith(false, 12, 2026, 1);
    expect(getTransactionsByPaidPaged).toHaveBeenCalledWith(false, 1, 2027, 1);
    const [[scheduled]] = replaceAll.mock.calls;
    expect(scheduled).toEqual([{ id: 7, title: "Vence amanhã", body: "Aluguel", at: new Date(2026, 11, 19, 9) }]);
    expect(JSON.stringify(scheduled)).not.toContain("1500");
  });

  it("sem permissão, continua desligado", async () => {
    requestPermission.mockResolvedValue(false);
    await expect(setRemindersEnabled(true)).resolves.toBe(false);
    expect(localStorage.getItem("dueReminders")).toBeNull();
  });

  it("o botão não espera o servidor para ligar", async () => {
    vi.mocked(getTransactionsByPaidPaged).mockReturnValue(new Promise(() => undefined));

    await expect(setRemindersEnabled(true)).resolves.toBe(true);
    expect(localStorage.getItem("dueReminders")).toBe("true");
  });

  it("desligar no meio de uma sincronização não agenda nada depois", async () => {
    localStorage.setItem("dueReminders", "true");
    let answer: () => void = () => undefined;
    const held = new Promise<void>((resolve) => (answer = resolve));
    vi.mocked(getTransactionsByPaidPaged).mockImplementation(async () => {
      await held;
      return page([{ id: 7, name: "Aluguel", competenceDate: "2026-12-20", paid: false, typeTransaction: 1 }]);
    });

    const syncing = syncReminders(now);
    localStorage.removeItem("dueReminders");
    answer();
    await syncing;

    expect(replaceAll).not.toHaveBeenCalled();
  });

  it("desligar cancela tudo", async () => {
    localStorage.setItem("dueReminders", "true");
    await setRemindersEnabled(false);
    expect(replaceAll).toHaveBeenCalledWith([]);
  });

  it("sair da conta cancela os lembretes dela", () => {
    clearAuth();
    expect(replaceAll).toHaveBeenCalledWith([]);
  });

  it("refaz a agenda quando as transações mudam, uma vez só por rajada", async () => {
    localStorage.setItem("dueReminders", "true");
    vi.useFakeTimers();
    const client = new QueryClient();
    const stop = startReminderSync(client);

    client.setQueryData(["transactions", "list"], []);
    client.setQueryData(["contacts"], []);
    await client.invalidateQueries({ queryKey: ["transactions"] });
    await vi.advanceTimersByTimeAsync(5_000);

    expect(replaceAll).toHaveBeenCalledTimes(1);
    stop();
  });
});
