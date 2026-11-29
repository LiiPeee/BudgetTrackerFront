import { AppLockCard } from "@/components/layout/AppLockCard";
import { Header } from "@/components/layout/Header";
import { PreferencesCard } from "@/components/layout/PreferencesCard";
import { RemindersCard } from "@/components/layout/RemindersCard";
import { ErrorStateCard } from "@/components/ui/async-state";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form } from "@/components/ui/form";
import { LoadingButton } from "@/components/ui/loading-button";
import { VerificationCodeField } from "@/components/ui/verification-code-field";
import { type VerificationCodeForm, verificationCodeSchema } from "@/helper/auth";
import { useToast } from "@/hooks/use-toast";
import { getErrorMessage } from "@/lib/api";
import { confirmAccountDeletion, requestAccountDeletion } from "@/services/account";
import { zodResolver } from "@hookform/resolvers/zod";
import { TriangleAlert } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

/**
 * Minha conta. Hoje só a exclusão, que as lojas exigem dentro do app e numa página web
 * (esta mesma página serve de link para a Play Store).
 */
export default function Account() {
  const { t } = useTranslation("account");
  const { toast } = useToast();
  const navigate = useNavigate();
  const form = useForm<VerificationCodeForm>({ resolver: zodResolver(verificationCodeSchema), defaultValues: { code: "" } });
  const [codeSent, setCodeSent] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function sendCode() {
    setErrorMessage(null);
    setIsSending(true);
    try {
      await requestAccountDeletion();
      setCodeSent(true);
    } catch (error) {
      setErrorMessage(getErrorMessage(error, t("sendFailed")));
    } finally {
      setIsSending(false);
    }
  }

  async function confirm(data: VerificationCodeForm) {
    setErrorMessage(null);
    try {
      await confirmAccountDeletion(data.code);
      toast({ title: t("deleted") });
      navigate("/auth", { replace: true });
    } catch (error) {
      setErrorMessage(getErrorMessage(error, t("confirmFailed")));
    }
  }

  return (
    <div className="page-shell min-h-screen">
      <Header />
      <main className="mx-auto w-full max-w-xl space-y-5 px-4 py-5 md:py-6">
        <h1 className="text-2xl font-bold text-foreground">{t("title")}</h1>

        <PreferencesCard />

        <AppLockCard />

        <RemindersCard />

        <Card className="surface-card rounded-lg border-destructive/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <TriangleAlert className="w-5 h-5" />
              {t("deleteTitle")}
            </CardTitle>
            <CardDescription>{t("deleteDescription")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {errorMessage ? <ErrorStateCard message={errorMessage} onRetry={() => setErrorMessage(null)} /> : null}

            {codeSent ? (
              <Form {...form}>
                <form onSubmit={form.handleSubmit(confirm)} className="space-y-4">
                  <p className="text-sm text-muted-foreground">{t("codeSent")}</p>
                  <VerificationCodeField control={form.control} name="code" label={t("codeLabel")} />
                  <LoadingButton
                    type="submit"
                    variant="destructive"
                    className="w-full"
                    isLoading={form.formState.isSubmitting}
                    loadingText={t("deleting")}
                  >
                    {t("confirmButton")}
                  </LoadingButton>
                  <LoadingButton type="button" variant="ghost" className="w-full" isLoading={isSending} onClick={sendCode}>
                    {t("resend")}
                  </LoadingButton>
                </form>
              </Form>
            ) : (
              <LoadingButton
                variant="destructive"
                className="w-full"
                isLoading={isSending}
                loadingText={t("sending")}
                onClick={sendCode}
              >
                {t("sendButton")}
              </LoadingButton>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
