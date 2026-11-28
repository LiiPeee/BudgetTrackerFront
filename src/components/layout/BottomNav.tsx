import { cn } from "@/helper/utils";
import { LayoutDashboard, List, PiggyBank, TrendingUp } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router-dom";

// As telas de uso diário, ao alcance do polegar. As demais continuam no menu lateral.
const ITEMS = [
  { to: "/dashboard", icon: LayoutDashboard, labelKey: "nav.dashboard" },
  { to: "/transactions-list", icon: List, labelKey: "nav.transactions" },
  { to: "/budgets", icon: PiggyBank, labelKey: "nav.budgets" },
  { to: "/stocks", icon: TrendingUp, labelKey: "nav.portfolio" },
];

export function BottomNav() {
  const { t } = useTranslation();
  const { pathname } = useLocation();

  return (
    <nav
      aria-label={t("nav.quickAccess")}
      className="bottom-nav fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-glass bg-card/95 pb-[var(--safe-bottom)] backdrop-blur-xl md:hidden"
    >
      {ITEMS.map(({ to, icon: Icon, labelKey }) => {
        const active = pathname === to;
        return (
          <Link
            key={to}
            to={to}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-h-14 flex-col items-center justify-center gap-1 px-1 text-[11px] font-medium",
              active ? "text-primary" : "text-muted-foreground",
            )}
          >
            <Icon className="h-5 w-5" />
            <span className="max-w-full truncate">{t(labelKey)}</span>
          </Link>
        );
      })}
    </nav>
  );
}
