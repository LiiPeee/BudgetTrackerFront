/** Há rede no aparelho? Não garante que o servidor responde. */
export interface Connectivity {
  isOnline(): boolean;
  subscribe(listener: (online: boolean) => void): () => void;
}
