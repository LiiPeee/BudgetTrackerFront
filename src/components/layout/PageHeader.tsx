import type { ReactNode } from "react";

type PageHeaderProps = {
  title: ReactNode;
  /** Botão principal da tela. */
  action?: ReactNode;
};

export function PageHeader({ title, action }: PageHeaderProps) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <h2 className="flex min-w-0 flex-wrap items-center gap-3 break-words text-2xl font-semibold text-foreground">{title}</h2>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
