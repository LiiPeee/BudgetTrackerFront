import { LocalNotifications } from "@capacitor/local-notifications";
import type { Reminder, Reminders } from "@/platform/ports/reminders";

export class LocalReminders implements Reminders {
  isAvailable(): boolean {
    return true;
  }

  async requestPermission(): Promise<boolean> {
    return (await LocalNotifications.requestPermissions()).display === "granted";
  }

  async replaceAll(reminders: Reminder[]): Promise<void> {
    const { notifications } = await LocalNotifications.getPending();
    if (notifications.length > 0) {
      await LocalNotifications.cancel({ notifications: notifications.map(({ id }) => ({ id })) });
    }
    if (reminders.length === 0) return;

    await LocalNotifications.schedule({
      notifications: reminders.map(({ id, title, body, at }) => ({
        id,
        title,
        body,
        schedule: { at, allowWhileIdle: true },
        // Alarme exato exigiria outra permissão: o plugin abriria as configurações do sistema a
        // cada sincronização. Alguns minutos de diferença não importam num aviso de véspera.
        isExactNotification: false,
      })),
    });
  }
}
