import { NAV_ITEMS } from "@/components/layout/nav-items";
import { QuickAddTransaction } from "@/components/transactions/QuickAddTransaction";
import { cn } from "@/helper/utils";
import { Menu } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router-dom";

// As telas de uso diário, ao alcance do polegar; as demais ficam em "Mais".
const [dashboard, transactions, budgets] = NAV_ITEMS;
const ITEM = "flex min-h-14 flex-col items-center justify-center gap-1 px-1 text-[11px] font-medium";

export function BottomNav({ onOpenMore }: { onOpenMore: () => void }) {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const isElsewhere = ![dashboard.to, transactions.to, budgets.to].some((to) => to === pathname);

  const link = ({ to, icon: Icon, labelKey }: (typeof NAV_ITEMS)[number]) => (
    <Link to={to} aria-current={pathname === to ? "page" : undefined} className={cn(ITEM, pathname === to ? "text-primary" : "text-muted-foreground")}>
      <Icon className="h-5 w-5" />
      <span className="max-w-full truncate">{t(labelKey)}</span>
    </Link>
  );

  return (
    <nav aria-label={t("nav.quickAccess")} className="bottom-nav fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-border bg-card pb-[var(--safe-bottom)]">
      {link(dashboard)}
      {link(transactions)}
      <div className="flex items-center justify-center">
        <QuickAddTransaction />
      </div>
      {link(budgets)}
      <button type="button" onClick={onOpenMore} className={cn(ITEM, isElsewhere ? "text-primary" : "text-muted-foreground")}>
        <Menu className="h-5 w-5" />
        <span className="max-w-full truncate">{t("nav.more")}</span>
      </button>
    </nav>
  );
}
