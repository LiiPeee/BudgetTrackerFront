import { ContactFormDialog } from "@/components/contacts/ContactFormDialog";
import { Header } from "@/components/layout/Header";
import { PageHeader } from "@/components/layout/PageHeader";
import { TableLoadingState } from "@/components/ui/async-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDeleteButton } from "@/components/ui/confirm-delete-button";
import { RefreshAllButton } from "@/components/ui/RefreshAll";
import { stackedTable, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn, maskPhone } from "@/helper/utils";
import { useContact } from "@/hooks/contact/use-contact";
import { Inbox, Pencil } from "lucide-react";
import { useTranslation } from "react-i18next";

const Contacts = () => {
  const { t } = useTranslation("contacts");
  const {
    editingContact,
    contactDefaults,
    isDialogOpen,
    isRefreshing,
    contacts,
    onOpenChange,
    getAllContact,
    handleEdit,
    submitContact,
    handleDelete,
  } = useContact();

  return (
    <div className="page-shell">
      <Header />

      <main className="container mx-auto px-4 py-8 lg:py-10">
        <PageHeader
          title={t("pageTitle")}
          subtitle={t("pageSubtitle")}
          action={
            <ContactFormDialog
              editingContact={editingContact}
              isDialogOpen={isDialogOpen}
              onOpenChange={onOpenChange}
              defaultValues={contactDefaults}
              onSubmit={submitContact}
            />
          }
        />

        <RefreshAllButton isRefreshing={isRefreshing} onRefresh={getAllContact} />
        <Card className="rounded-2xl reveal-up stagger-2">
          <CardHeader>
            <CardTitle>{t("listTitle")}</CardTitle>
          </CardHeader>
          <CardContent>
            {isRefreshing && contacts.length === 0 ? (
              <TableLoadingState columns={4} rows={6} />
            ) : (
              <Table role="table" className={stackedTable.table}>
                <TableHeader className={stackedTable.header}>
                  <TableRow role="row">
                    <TableHead role="columnheader">{t("colName")}</TableHead>
                    <TableHead role="columnheader">{t("colEmail")}</TableHead>
                    <TableHead role="columnheader">{t("colPhone")}</TableHead>
                    <TableHead role="columnheader" className="text-right">{t("colActions")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className={stackedTable.body}>
                  {contacts.length === 0 ? (
                    <TableRow role="row" className={stackedTable.fullRow}>
                      <TableCell role="cell" className={stackedTable.fullCell} colSpan={4}>
                        <div className="empty-state">
                          <Inbox className="w-6 h-6 text-muted-foreground" />
                          <p className="text-sm font-medium text-foreground">{t("emptyTitle")}</p>
                          <p className="text-xs text-muted-foreground">{t("emptySubtitle")}</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    contacts.map((contact) => (
                      <TableRow key={contact.id ?? contact.email ?? contact.name} role="row" className={cn("table-row-lift", stackedTable.row)}>
                        <TableCell role="cell" data-label={t("colName")} className={cn(stackedTable.cell, "col-span-2 break-words font-medium")}>{contact.name}</TableCell>
                        <TableCell role="cell" data-label={t("colEmail")} className={cn(stackedTable.cell, "col-span-2 break-all md:break-normal")}>{contact.email}</TableCell>
                        <TableCell role="cell" data-label={t("colPhone")} className={cn(stackedTable.cell, "whitespace-nowrap")}>{maskPhone(contact.phone ?? "")}</TableCell>
                        <TableCell role="cell" className={cn(stackedTable.fullCell, "text-right")}>
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="rounded-full hover:scale-105 transition-transform"
                              aria-label={t("editAria")}
                              onClick={() => handleEdit(contact)}
                            >
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <ConfirmDeleteButton
                              label={t("deleteAria")}
                              title={t("confirmDeleteTitle")}
                              description={t("confirmDeleteDescription", { name: contact.name ?? "" })}
                              onConfirm={() => contact.id && void handleDelete(contact.id)}
                            />
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default Contacts;
