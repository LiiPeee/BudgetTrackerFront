import { BottomNav } from "@/components/layout/BottomNav";
import { Brand } from "@/components/layout/Brand";
import { NavLinks } from "@/components/layout/NavLinks";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { useIsCompact } from "@/hooks/use-is-compact";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

/** Navegação do app: coluna à esquerda no computador; no celular, só a barra de baixo. */
export const Header = () => {
  const { t } = useTranslation();
  const isCompact = useIsCompact();
  const [moreOpen, setMoreOpen] = useState(false);

  if (!isCompact) {
    return (
      <aside className="app-sidebar fixed inset-y-0 left-0 z-40 flex w-60 flex-col gap-5 overflow-y-auto bg-brand px-3 py-4 text-brand-foreground">
        <Link to="/dashboard" className="px-2">
          <Brand onBrand />
        </Link>
        <NavLinks onBrand />
      </aside>
    );
  }

  return (
    <>
      <BottomNav onOpenMore={() => setMoreOpen(true)} />
      <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
        <SheetContent side="bottom" className="max-h-[85vh] space-y-3 overflow-y-auto rounded-t-lg bg-card px-3 pb-[calc(1rem+var(--safe-bottom))] pt-4">
          <SheetTitle className="px-3 text-base">{t("nav.more")}</SheetTitle>
          <SheetDescription className="sr-only">{t("nav.moreDescription")}</SheetDescription>
          <NavLinks onNavigate={() => setMoreOpen(false)} />
        </SheetContent>
      </Sheet>
    </>
  );
};
