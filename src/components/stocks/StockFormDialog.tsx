import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useDiscardGuard } from "@/components/ui/use-discard-guard";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { FormTextField } from "@/components/ui/form-text-field";
import { LoadingButton } from "@/components/ui/loading-button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FIXED_INCOME_TYPES, type StockForm, stockFormDefaults, stockFormSchema } from "@/helper/stock";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

type StockFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: StockForm) => Promise<void> | void;
};

export function StockFormDialog({ open, onOpenChange, onSubmit }: StockFormDialogProps) {
  const { t } = useTranslation("stocks");
  const form = useForm<StockForm>({
    resolver: zodResolver(stockFormSchema),
    defaultValues: stockFormDefaults,
  });
  const { isSubmitting } = form.formState;
  const isRendaFixa = form.watch("isStock") === "false";

  useEffect(() => {
    if (open) form.reset(stockFormDefaults);
  }, [open, form]);

  const { handleOpenChange, confirmation } = useDiscardGuard({
    isDirty: form.formState.isDirty,
    isSubmitting,
    onOpenChange,
  });

  return (
    <>
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogTrigger asChild>
          <Button className="gap-2">
            <Plus className="w-4 h-4" />
            {t("newAsset")}
          </Button>
        </DialogTrigger>

        <DialogContent className="border-glass bg-card/90 backdrop-blur-md">
          <DialogHeader>
            <DialogTitle>{t("newAsset")}</DialogTitle>
            <DialogDescription>{t("formDescription")}</DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormTextField control={form.control} name="ticker" label={t("fieldTicker")} placeholder={t("tickerPlaceholder")} />
              <FormTextField control={form.control} name="title" label={t("fieldName")} placeholder={t("namePlaceholder")} />
              <FormTextField control={form.control} name="price" label={t("fieldBuyPrice")} type="number" step="0.01" placeholder={t("buyPricePlaceholder")} />
              <FormTextField control={form.control} name="quantity" label={t("fieldQuantity")} type="number" step="1" placeholder={t("quantityPlaceholder")} />
              <FormTextField control={form.control} name="description" label={t("fieldDescription")} placeholder={t("descriptionPlaceholder")} />

              <FormField
                control={form.control}
                name="isStock"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("assetTypeField")}</FormLabel>
                    <Select
                      value={field.value}
                      onValueChange={(v) => {
                        field.onChange(v);
                        form.setValue("fixedIncomeType", "");
                      }}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="true">{t("assetTypeStock")}</SelectItem>
                        <SelectItem value="false">{t("assetTypeFixedIncome")}</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {isRendaFixa && (
                <>
                  <FormField
                    control={form.control}
                    name="fixedIncomeType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("fixedIncomeTypeField")}</FormLabel>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder={t("fixedIncomeTypePlaceholder")} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {FIXED_INCOME_TYPES.map((type) => (
                              <SelectItem key={type} value={type}>
                                {type}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormTextField control={form.control} name="cdiRate" label={t("cdiRateField")} type="number" step="0.01" placeholder={t("cdiRatePlaceholder")} />
                  <FormTextField control={form.control} name="investmentDate" label={t("investmentDateField")} type="date" />
                </>
              )}

              <LoadingButton type="submit" className="w-full" isLoading={isSubmitting} loadingText={t("saving")}>
                {t("create")}
              </LoadingButton>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      {confirmation}
    </>
  );
}
