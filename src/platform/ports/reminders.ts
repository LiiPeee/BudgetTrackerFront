export type Reminder = { id: number; title: string; body: string; at: Date };

export interface Reminders {
  /** O aparelho agenda notificações locais? */
  isAvailable(): boolean;
  /** Pede a permissão de notificar; true se concedida. */
  requestPermission(): Promise<boolean>;
  /** Troca todos os lembretes agendados por estes. Lista vazia cancela tudo. */
  replaceAll(reminders: Reminder[]): Promise<void>;
}
