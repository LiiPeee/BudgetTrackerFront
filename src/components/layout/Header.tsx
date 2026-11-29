import { BottomNav } from "@/components/layout/BottomNav";
import { Brand } from "@/components/layout/Brand";
import { NavLinks } from "@/components/layout/NavLinks";
import { NavPreferences } from "@/components/layout/NavPreferences";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { useIsCompact } from "@/hooks/use-is-compact";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

/** Navegação do app: coluna à esquerda no computador; no celular, marca no topo e barra embaixo. */
export const Header = () => {
  const { t } = useTranslation();
  const isCompact = useIsCompact();
  const [moreOpen, setMoreOpen] = useState(false);

  if (!isCompact) {
    return (
      <aside className="app-sidebar fixed inset-y-0 left-0 z-40 flex w-60 flex-col gap-6 overflow-y-auto border-r border-border bg-card px-3 py-4">
        <Link to="/dashboard" className="px-2">
          <Brand />
        </Link>
        <NavLinks />
        <div className="mt-auto">
          <NavPreferences />
        </div>
      </aside>
    );
  }

  return (
    <>
      <header className="sticky top-[var(--safe-top)] z-40 flex h-14 items-center border-b border-border bg-card px-4">
        <Link to="/dashboard" className="flex min-h-11 items-center">
          <Brand />
        </Link>
      </header>
      <BottomNav onOpenMore={() => setMoreOpen(true)} />
      <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
        <SheetContent side="bottom" className="max-h-[85vh] space-y-4 overflow-y-auto rounded-t-lg bg-card px-3 pb-[calc(1rem+var(--safe-bottom))] pt-4">
          <SheetTitle className="px-3 text-base">{t("nav.more")}</SheetTitle>
          <SheetDescription className="sr-only">{t("nav.moreDescription")}</SheetDescription>
          <NavLinks onNavigate={() => setMoreOpen(false)} />
          <NavPreferences onLogOut={() => setMoreOpen(false)} />
        </SheetContent>
      </Sheet>
    </>
  );
};
