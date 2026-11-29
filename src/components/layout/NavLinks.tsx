import { ACCOUNT_ITEM, NAV_ITEMS } from "@/components/layout/nav-items";
import { cn } from "@/helper/utils";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router-dom";

type NavLinksProps = {
  onNavigate?: () => void;
  /** Sobre o fundo da marca (coluna do computador), com "Minha conta" no rodapé. */
  onBrand?: boolean;
};

/** Lista de destinos, usada na coluna do computador e no menu "Mais" do celular. */
export function NavLinks({ onNavigate, onBrand }: NavLinksProps) {
  const { t } = useTranslation();
  const { pathname } = useLocation();

  return (
    <nav className={cn("flex flex-col gap-0.5", onBrand && "flex-1")}>
      {[...NAV_ITEMS, ACCOUNT_ITEM].map(({ to, icon: Icon, labelKey }) => {
        const active = pathname === to;
        const tone = onBrand
          ? active
            ? "bg-brand-active font-medium text-brand-foreground"
            : "text-brand-muted hover:bg-brand-active hover:text-brand-foreground"
          : active
            ? "bg-muted font-semibold text-foreground"
            : "text-muted-foreground hover:bg-muted hover:text-foreground";
        return (
          <Link
            key={to}
            to={to}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn("flex min-h-11 items-center gap-3 rounded-md px-3 text-sm md:min-h-9", tone, onBrand && to === ACCOUNT_ITEM.to && "mt-auto")}
          >
            <Icon className={cn("h-4 w-4", active && !onBrand && "text-primary")} />
            {t(labelKey)}
          </Link>
        );
      })}
    </nav>
  );
}
