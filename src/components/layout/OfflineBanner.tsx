import { platform } from "@/platform";
import { WifiOff } from "lucide-react";
import { useSyncExternalStore } from "react";
import { useTranslation } from "react-i18next";

const subscribe = (notify: () => void) => platform.connectivity.subscribe(notify);
const isOnline = () => platform.connectivity.isOnline();

export function OfflineBanner() {
  const { t } = useTranslation();
  const online = useSyncExternalStore(subscribe, isOnline);
  if (online) return null;

  return (
    // Informa sem atrapalhar: fica acima da navegação inferior e deixa o toque passar. No topo, cobria
    // o cabeçalho e, sem rede, não dava para abrir o menu.
    <div
      role="status"
      className="pointer-events-none fixed inset-x-3 bottom-[calc(4rem+var(--safe-bottom))] z-50 mx-auto flex max-w-md items-center justify-center gap-2 rounded-lg bg-destructive px-4 py-3 text-center text-sm font-medium text-destructive-foreground shadow-lg md:bottom-4"
    >
      <WifiOff className="h-4 w-4 shrink-0" />
      {t("offlineBanner")}
    </div>
  );
}
