import type { ReactNode } from "react";

type PageHeaderProps = {
  title: ReactNode;
  subtitle: ReactNode;
  /** Botão principal da tela. No celular ocupa a largura toda, abaixo do título. */
  action?: ReactNode;
};

export function PageHeader({ title, subtitle, action }: PageHeaderProps) {
  return (
    <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <div className="reveal-up min-w-0 flex-1 rounded-3xl border border-glass bg-card/70 px-5 py-5 shadow-medium backdrop-blur-md sm:px-6 sm:py-6">
        <h2 className="mb-2 flex flex-wrap items-center gap-3 break-words text-2xl font-bold text-foreground sm:text-3xl lg:text-4xl">
          {title}
        </h2>
        <p className="text-base text-muted-foreground">{subtitle}</p>
      </div>
      {action ? <div className="shrink-0 [&_button]:w-full sm:[&_button]:w-auto">{action}</div> : null}
    </div>
  );
}
