import { toCategoryKey } from "@/helper/category";
import { cn } from "@/helper/utils";
import { Briefcase, Car, ChartLine, Film, Gift, GraduationCap, HeartPulse, House, type LucideIcon, ShoppingBag, ShoppingCart, Sofa, Tag, TrendingUp } from "lucide-react";

/** Ícone e cor de cada categoria: a pessoa reconhece o lançamento antes de ler. */
const STYLES: Record<string, [LucideIcon, string]> = {
  moradia: [House, "bg-pink-100 text-pink-800 dark:bg-pink-950 dark:text-pink-200"],
  transporte: [Car, "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200"],
  alimentacao: [ShoppingCart, "bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-200"],
  saude: [HeartPulse, "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200"],
  educacao: [GraduationCap, "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200"],
  lazer: [Film, "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-200"],
  bens_pessoais: [ShoppingBag, "bg-cyan-100 text-cyan-800 dark:bg-cyan-950 dark:text-cyan-200"],
  investimento: [TrendingUp, "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"],
  renda_variavel: [ChartLine, "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200"],
  beneficios: [Gift, "bg-lime-100 text-lime-800 dark:bg-lime-950 dark:text-lime-200"],
  salario: [Briefcase, "bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-200"],
  conforto: [Sofa, "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200"],
};
const OTHER: [LucideIcon, string] = [Tag, "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"];

export function CategoryIcon({ name, className }: { name: string | null | undefined; className?: string }) {
  const [Icon, colors] = STYLES[toCategoryKey(name ?? "")] ?? OTHER;
  return (
    <span aria-hidden="true" className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full", colors, className)}>
      <Icon className="h-1/2 w-1/2" />
    </span>
  );
}
