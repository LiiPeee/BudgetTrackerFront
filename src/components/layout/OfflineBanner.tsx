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
    <div
      role="status"
      className="fixed inset-x-0 top-[var(--safe-top)] z-50 flex items-center justify-center gap-2 bg-destructive px-4 py-3 text-center text-sm font-medium text-destructive-foreground"
    >
      <WifiOff className="h-4 w-4 shrink-0" />
      {t("offlineBanner")}
    </div>
  );
}
