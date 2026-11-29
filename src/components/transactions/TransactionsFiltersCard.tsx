import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CategoryList, toCategoryKey } from "@/helper/category";
import type { Contact } from "@/helper/contact";
import { getMonthNames, monthNames } from "@/helper/utils";
import { useTranslation } from "react-i18next";

type TransactionsFiltersCardProps = {
  month: string;
  year: string;
  filterCategory: string;
  filterType: string;
  filterContact: string;
  filterPaid: string;
  filterInstallments: string;
  contacts: Contact[];
  onChangeMonth: (value: string) => void;
  onChangeYear: (value: string) => void;
  onChangeCategory: (value: string) => void;
  onChangeType: (value: string) => void;
  onChangeContact: (value: string) => void;
  onChangePaid: (value: string) => void;
  onChangeInstallments: (value: string) => void;
  onApplyFilters: () => void;
};

export function TransactionsFiltersCard({
  month,
  year,
  filterCategory,
  filterType,
  filterContact,
  filterPaid,
  filterInstallments,
  contacts,
  onChangeMonth,
  onChangeYear,
  onChangeCategory,
  onChangeType,
  onChangeContact,
  onChangePaid,
  onChangeInstallments,
  onApplyFilters,
}: TransactionsFiltersCardProps) {
  const { t, i18n } = useTranslation("transactions");
  const localizedMonths = getMonthNames(i18n.language);
  return (
    <Card className="surface-card rounded-2xl mb-6 reveal-up stagger-1">
      <CardHeader>
        <CardTitle>{t("filters")}</CardTitle>
      </CardHeader>

      <CardContent>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2 focus-premium rounded-xl p-1">
            <label className="text-sm font-medium">{t("month")}</label>
            <Select value={month} onValueChange={onChangeMonth}>
              <SelectTrigger aria-label={t("month")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {monthNames.map((monthName, index) => (
                  <SelectItem key={monthName} value={monthName}>
                    {localizedMonths[index]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2 focus-premium rounded-xl p-1">
            <label className="text-sm font-medium">{t("year")}</label>
            <Input
              id="year"
              type="number"
              step="1"
              value={year}
              onChange={(event) => onChangeYear(event.target.value)}
              placeholder={t("yearPlaceholder")}
              required
            />
          </div>
        </div>
      </CardContent>

      <CardContent>
        <div className="grid gap-4 md:grid-cols-4">
          <div className="space-y-2 focus-premium rounded-xl p-1">
            <label className="text-sm font-medium">{t("colCategory")}</label>
            <Select value={filterCategory} onValueChange={onChangeCategory}>
              <SelectTrigger aria-label={t("colCategory")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("allCategories")}</SelectItem>
                {Object.keys(CategoryList)
                  .filter((key) => Number.isNaN(Number(key)))
                  .map((category) => (
                    <SelectItem key={category} value={category}>
                      {t(`categories.${toCategoryKey(category)}`)}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2 focus-premium rounded-xl p-1">
            <label className="text-sm font-medium">{t("type")}</label>
            <Select value={filterType} onValueChange={onChangeType}>
              <SelectTrigger aria-label={t("type")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("allTypes")}</SelectItem>
                <SelectItem value="INCOME">{t("typeIncome")}</SelectItem>
                <SelectItem value="EXPENSE">{t("typeExpense")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2 focus-premium rounded-xl p-1">
            <label className="text-sm font-medium">{t("contact")}</label>
            <Select value={filterContact} onValueChange={onChangeContact}>
              <SelectTrigger aria-label={t("contact")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("allContacts")}</SelectItem>
                {contacts.map((contact) => (
                  <SelectItem key={contact.id} value={String(contact.id)}>
                    {contact.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2 focus-premium rounded-xl p-1">
            <label className="text-sm font-medium">{t("filterPaidLabel")}</label>
            <Select value={filterPaid} onValueChange={onChangePaid}>
              <SelectTrigger aria-label={t("filterPaidLabel")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("allPaidStatus")}</SelectItem>
                <SelectItem value="true">{t("yes")}</SelectItem>
                <SelectItem value="false">{t("no")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2 focus-premium rounded-xl p-1">
            <label className="text-sm font-medium">{t("filterInstallmentsLabel")}</label>
            <Select value={filterInstallments} onValueChange={onChangeInstallments}>
              <SelectTrigger aria-label={t("filterInstallmentsLabel")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("allInstallments")}</SelectItem>
                <SelectItem value="true">{t("onlyInstallments")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>

      <Button
        variant="outline"
        className="w-full h-16 flex-col gap-2 rounded-b-2xl border-0 border-t border-glass bg-card/45"
        onClick={onApplyFilters}
      >
        {t("applyFilters")}
      </Button>
    </Card>
  );
}
