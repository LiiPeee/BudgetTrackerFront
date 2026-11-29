import { LocalNotifications } from "@capacitor/local-notifications";
import { LocalReminders } from "./local-reminders";

vi.mock("@capacitor/local-notifications", () => ({
  LocalNotifications: {
    requestPermissions: vi.fn(async () => ({ display: "denied" })),
    getPending: vi.fn(async () => ({ notifications: [{ id: 1 }] })),
    cancel: vi.fn(),
    schedule: vi.fn(),
  },
}));

describe("lembretes locais", () => {
  beforeEach(() => vi.clearAllMocks());

  it("permissão negada é um não", async () => {
    await expect(new LocalReminders().requestPermission()).resolves.toBe(false);
  });

  it("troca a agenda: cancela o que havia e agenda o novo", async () => {
    const at = new Date(2026, 11, 19, 9);
    await new LocalReminders().replaceAll([{ id: 7, title: "Vence amanhã", body: "Aluguel", at }]);

    expect(LocalNotifications.cancel).toHaveBeenCalledWith({ notifications: [{ id: 1 }] });
    expect(LocalNotifications.schedule).toHaveBeenCalledWith({
      notifications: [{ id: 7, title: "Vence amanhã", body: "Aluguel", schedule: { at, allowWhileIdle: true }, isExactNotification: false }],
    });
  });

  it("lista vazia só cancela", async () => {
    await new LocalReminders().replaceAll([]);
    expect(LocalNotifications.cancel).toHaveBeenCalled();
    expect(LocalNotifications.schedule).not.toHaveBeenCalled();
  });
});
