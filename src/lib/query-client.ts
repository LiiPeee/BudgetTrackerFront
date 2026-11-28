import { QUERY_GC_TIME, QUERY_STALE_TIME } from "@/constants/query";
import { TimeoutError } from "@/lib/http";
import { platform } from "@/platform";
import { onlineManager, QueryClient } from "@tanstack/react-query";

// Sem rede as consultas esperam; quando ela volta, buscam de novo.
onlineManager.setEventListener((setOnline) => {
  setOnline(platform.connectivity.isOnline());
  return platform.connectivity.subscribe(setOnline);
});

// Fora do App para que o logout e o login possam apagar o cache: sem isso, a conta
// seguinte na mesma aba veria os dados da anterior.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: QUERY_STALE_TIME,
      gcTime: QUERY_GC_TIME,
      // Depois de 20 s sem resposta, mostra o erro em vez de esperar outros 20.
      retry: (failures, error) => failures < 1 && !(error instanceof TimeoutError),
      refetchOnWindowFocus: false,
    },
    mutations: {
      // Repeating a failed POST can create the record twice.
      retry: 0,
      // Sem rede a gravação falha na hora; na fila ela seria enviada sem o usuário saber.
      networkMode: "always",
    },
  },
});
