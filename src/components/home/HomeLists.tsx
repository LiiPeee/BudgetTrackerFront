import { CategoryIcon } from "@/components/category/CategoryIcon";
import { useHideValues } from "@/contexts/hide-values-context";
import { getCategoryLabel } from "@/helper/category";
import { dueStatus } from "@/helper/relative-date";
import type { TransactionResponse } from "@/helper/transaction";
import { cn, formatBRLMasked } from "@/helper/utils";
import type { CategoryChartData } from "@/hooks/transaction/category-breakdown";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

const SHOWN = 4;

type SectionProps = { title: string; aside?: ReactNode; children: ReactNode; tour?: string };

/** Bloco do resumo: no celular ocupa a largura toda, separado por uma faixa; no computador, um cartão. */
export function HomeSection({ title, aside, children, tour }: SectionProps) {
  return (
    <section data-tour={tour} className="min-w-0 border-t-8 border-background bg-card px-4 py-3 md:rounded-lg md:border md:border-border">
      <div className="flex min-h-8 items-center justify-between gap-3">
        <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
        {aside ? <div className="text-sm tabular-nums text-muted-foreground">{aside}</div> : null}
      </div>
      {children}
    </section>
  );
}

function Line({ category, title, detail, value }: { category: string | null | undefined; title: string; detail: ReactNode; value: string }) {
  return (
    <li className="flex items-center gap-3 py-2">
      <CategoryIcon name={category} />
      <span className="min-w-0 flex-1">
        <span className="block truncate">{title}</span>
        <span className="block text-[13px] text-muted-foreground">{detail}</span>
      </span>
      <span className="shrink-0 font-medium tabular-nums">{value}</span>
    </li>
  );
}

const Empty = ({ children }: { children: ReactNode }) => <p className="py-5 text-center text-sm text-muted-foreground">{children}</p>;

/** O que ainda falta pagar no mês, com o prazo em palavras. */
export function DueList({ transactions, today }: { transactions: TransactionResponse[]; today: Date }) {
  const { t } = useTranslation("dashboard");
  const { isHidden } = useHideValues();

  if (transactions.length === 0) return <Empty>{t("nothingToPay")}</Empty>;

  return (
    <>
      <ul>
        {transactions.slice(0, SHOWN).map((transaction) => {
          const date = transaction.competenceDate ?? transaction.createdDate;
          const due = date ? dueStatus(date, today) : null;
          return (
            <Line
              key={transaction.id}
              category={transaction.category?.name}
              title={transaction.name ?? "-"}
              detail={
                <>
                  {due ? <span className={cn(due.overdue && "text-destructive")}>{t(due.key, { day: due.day })}</span> : null}
                  {transaction.quantityOfInstallment ? ` · ${transaction.quantityOfInstallment}` : null}
                </>
              }
              value={formatBRLMasked(Number(transaction.amount) || 0, isHidden)}
            />
          );
        })}
      </ul>
      {transactions.length > SHOWN ? (
        <Link to="/transactions-list" className="flex min-h-11 items-center justify-center text-sm font-medium text-primary">
          {t("seeAll")} ({transactions.length})
        </Link>
      ) : null}
    </>
  );
}

/** As categorias que mais pesaram. */
export function TopCategories({ data }: { data: CategoryChartData[] }) {
  const { t } = useTranslation("dashboard");
  const { t: common } = useTranslation();
  const { isHidden } = useHideValues();

  if (data.length === 0) return <Empty>{common("chartEmpty")}</Empty>;

  return (
    <ul>
      {data.slice(0, SHOWN).map((item) => (
        <Line
          key={item.category}
          category={item.category}
          title={getCategoryLabel(item.category)}
          detail={t("ofSpending", { value: Math.round(item.percentage) })}
          value={formatBRLMasked(item.total, isHidden)}
        />
      ))}
    </ul>
  );
}
