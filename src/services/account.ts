import { clearAuth, postVoid } from "@/lib/api";

/** Envia ao e-mail da conta o código que confirma a exclusão. */
export async function requestAccountDeletion(): Promise<void> {
  await postVoid("/Account/RequestDeletion", undefined, { fallback: "Falha ao enviar o código" });
}

/** Apaga a conta e todos os dados dela; depois disso a sessão local não vale mais nada. */
export async function confirmAccountDeletion(code: string): Promise<void> {
  await postVoid("/Account/ConfirmDeletion", { code }, { fallback: "Código inválido ou expirado" });
  clearAuth();
}
