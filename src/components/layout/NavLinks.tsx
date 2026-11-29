import { ACCOUNT_ITEM, NAV_ITEMS } from "@/components/layout/nav-items";
import { cn } from "@/helper/utils";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router-dom";

/** Lista de destinos, usada na coluna do computador e no menu "Mais" do celular. */
export function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useTranslation();
  const { pathname } = useLocation();

  return (
    <nav className="flex flex-col gap-0.5">
      {[...NAV_ITEMS, ACCOUNT_ITEM].map(({ to, icon: Icon, labelKey }) => {
        const active = pathname === to;
        return (
          <Link
            key={to}
            to={to}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-h-11 items-center gap-3 rounded-md px-3 text-sm md:min-h-9",
              active ? "bg-muted font-semibold text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Icon className={cn("h-4 w-4", active && "text-primary")} />
            {t(labelKey)}
          </Link>
        );
      })}
    </nav>
  );
}
