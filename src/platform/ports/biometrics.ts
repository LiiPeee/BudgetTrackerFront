export interface Biometrics {
  /** O aparelho tem como confirmar a identidade (digital, rosto ou o bloqueio de tela)? */
  isAvailable(): Promise<boolean>;
  /** true se a pessoa se identificou; false se cancelou ou falhou. */
  authenticate(reason: string): Promise<boolean>;
}
