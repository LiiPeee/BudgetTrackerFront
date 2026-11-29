import { BarChart2, LayoutDashboard, List, PiggyBank, TrendingUp, UserRound, Users } from "lucide-react";

export const NAV_ITEMS = [
  { to: "/dashboard", icon: LayoutDashboard, labelKey: "nav.dashboard" },
  { to: "/transactions-list", icon: List, labelKey: "nav.transactions" },
  { to: "/budgets", icon: PiggyBank, labelKey: "nav.budgets" },
  { to: "/contacts", icon: Users, labelKey: "nav.contacts" },
  { to: "/stocks", icon: TrendingUp, labelKey: "nav.portfolio" },
  { to: "/reports", icon: BarChart2, labelKey: "nav.reports" },
] as const;

export const ACCOUNT_ITEM = { to: "/account", icon: UserRound, labelKey: "nav.account" } as const;
