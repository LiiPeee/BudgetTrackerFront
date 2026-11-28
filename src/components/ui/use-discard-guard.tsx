import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useState } from "react";
import { useTranslation } from "react-i18next";

type DiscardGuardOptions = {
  isDirty: boolean;
  isSubmitting: boolean;
  onOpenChange: (open: boolean) => void;
};

/**
 * Para formulários em diálogo: quem já digitou algo é consultado antes de fechar (X, Esc, toque
 * fora ou botão voltar). Fechar depois de salvar não passa por aqui.
 */
export function useDiscardGuard({ isDirty, isSubmitting, onOpenChange }: DiscardGuardOptions) {
  const { t } = useTranslation();
  const [asking, setAsking] = useState(false);

  const handleOpenChange = (next: boolean) => {
    if (isSubmitting) return;
    if (!next && isDirty) setAsking(true);
    else onOpenChange(next);
  };

  const confirmation = (
    <AlertDialog open={asking} onOpenChange={setAsking}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("discardTitle")}</AlertDialogTitle>
          <AlertDialogDescription>{t("discardDescription")}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t("keepEditing")}</AlertDialogCancel>
          <AlertDialogAction onClick={() => onOpenChange(false)}>{t("discard")}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );

  return { handleOpenChange, confirmation };
}
