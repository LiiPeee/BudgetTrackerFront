import { StockAvatar } from "@/components/stocks/StockAvatar";
import { TableLoadingState } from "@/components/ui/async-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Button } from "@/components/ui/button";
import { stackedTable, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { canViewCdiHistory, type StockResponse } from "@/helper/stock";
import { formatBRLMasked } from "@/helper/utils";
import { Calculator, TrendingDown, TrendingUp } from "lucide-react";
import { useTranslation } from "react-i18next";

type StocksPaginatedTableProps = {
  stocks: StockResponse[];
  currentPage: number;
  totalPages: number;
  totalRecords: number;
  isLoading?: boolean;
  isHidden?: boolean;
  onPageChange: (page: number) => void;
  onViewHistory?: (stock: StockResponse) => void;
};

function isPositive(percentage: string): boolean {
  return !percentage.startsWith("-");
}

export function StocksPaginatedTable({
  stocks,
  currentPage,
  totalPages,
  totalRecords,
  isLoading = false,
  isHidden = false,
  onPageChange,
  onViewHistory,
}: StocksPaginatedTableProps) {
  const { t } = useTranslation("stocks");

  return (
    <Card className="surface-card rounded-lg">
      <CardHeader>
        <CardTitle>
          {t("tableTitle")} ({totalRecords})
        </CardTitle>
      </CardHeader>

      <CardContent>
        {isLoading && stocks.length === 0 ? (
          <TableLoadingState columns={6} rows={6} />
        ) : (
          <Table role="table" className={stackedTable.table}>
            <TableHeader className={stackedTable.header}>
              <TableRow role="row">
                <TableHead role="columnheader" className="w-[140px]">{t("columnTicker")}</TableHead>
                <TableHead role="columnheader" className="w-[110px] text-right">{t("columnQuantity")}</TableHead>
                <TableHead role="columnheader" className="w-[160px] text-right">{t("columnMarketPrice")}</TableHead>
                <TableHead role="columnheader" className="w-[160px] text-right">{t("columnBuyPrice")}</TableHead>
                <TableHead role="columnheader" className="w-[140px] text-right">{t("columnChange")}</TableHead>
                <TableHead role="columnheader" className="w-[60px]" />
              </TableRow>
            </TableHeader>

            <TableBody className={stackedTable.body}>
              {stocks.length === 0 ? (
                <TableRow role="row" className={stackedTable.fullRow}>
                  <TableCell role="cell" className={stackedTable.fullCell} colSpan={6}>
                    <div className="empty-state">
                      <TrendingUp className="w-6 h-6 text-muted-foreground" />
                      <p className="text-sm font-medium text-foreground">{t("emptyTitle")}</p>
                      <p className="text-xs text-muted-foreground">{t("emptySubtitle")}</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                stocks.map((stock, index) => {
                  const positive = isPositive(stock.percentage);
                  return (
                    <TableRow role="row" key={`${stock.ticker}-${index}`} className={`${stackedTable.row}`}>
                      <TableCell role="cell" data-label={t("columnTicker")} className={`${stackedTable.cell}`}>
                        <div className="flex items-center gap-2">
                          <StockAvatar ticker={stock.ticker} />
                          <span className="font-semibold">{stock.ticker}</span>
                        </div>
                      </TableCell>
                      <TableCell role="cell" data-label={t("columnQuantity")} className={`md:text-right tabular-nums ${stackedTable.cell}`}>{stock.quantity}</TableCell>
                      <TableCell role="cell" data-label={t("columnMarketPrice")} className={`md:text-right ${stackedTable.cell}`}>{formatBRLMasked(stock.priceMarket, isHidden)}</TableCell>
                      <TableCell role="cell" data-label={t("columnBuyPrice")} className={`md:text-right ${stackedTable.cell}`}>{formatBRLMasked(stock.priceBuyed, isHidden)}</TableCell>
                      <TableCell role="cell" data-label={t("columnChange")} className={`md:text-right font-medium ${positive ? "text-success" : "text-destructive"} ${stackedTable.cell}`}>
                        <span className="inline-flex items-center justify-end gap-1">
                          {positive ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                          {stock.percentage}
                        </span>
                      </TableCell>
                      <TableCell role="cell" data-label="" className={`md:text-right ${stackedTable.cell}`}>
                        {canViewCdiHistory(stock) && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="rounded-full"
                            aria-label={t("viewHistoryAria")}
                            onClick={() => onViewHistory?.(stock)}
                          >
                            <Calculator className="w-4 h-4" />
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        )}

        <div className="mt-4 flex items-center justify-between gap-4">
          <div className="text-sm text-muted-foreground">
            {t("pagination", { current: currentPage, total: totalPages })}
            <span className="ml-2">({t("totalLabel", { value: totalRecords })})</span>
          </div>

          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  aria-disabled={currentPage === 1}
                  className={currentPage === 1 ? "pointer-events-none opacity-50" : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    onPageChange(Math.max(1, currentPage - 1));
                  }}
                />
              </PaginationItem>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <PaginationItem key={page}>
                  <PaginationLink
                    href="#"
                    isActive={page === currentPage}
                    onClick={(e) => {
                      e.preventDefault();
                      onPageChange(page);
                    }}
                  >
                    {page}
                  </PaginationLink>
                </PaginationItem>
              ))}

              <PaginationItem>
                <PaginationNext
                  href="#"
                  aria-disabled={currentPage === totalPages}
                  className={currentPage === totalPages ? "pointer-events-none opacity-50" : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    onPageChange(Math.min(totalPages, currentPage + 1));
                  }}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      </CardContent>
    </Card>
  );
}
