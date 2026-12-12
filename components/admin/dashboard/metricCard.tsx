import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import type { PeriodComparison } from "@/types/dashboard.types";

type MetricCardProps = {
  title: string;
  value: string;
  description: string;
  icon: LucideIcon;
  comparison?: PeriodComparison;
  featured?: boolean;
};

export function MetricCard({
  title,
  value,
  description,
  icon: Icon,
  comparison,
  featured = false,
}: MetricCardProps) {
  const change = comparison?.percentageChange;
  const isPositive = change !== null && change !== undefined && change >= 0;

  return (
    <Card className={featured ? "admin-featured-metric" : undefined}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>

        <div className="admin-metric-icon rounded-md p-2">
          <Icon className="size-4" />
        </div>
      </CardHeader>

      <CardContent>
        <div className="text-3xl font-semibold tracking-[-.06em] tabular-nums">{value}</div>

        <div className="mt-2 flex flex-wrap items-center gap-1 text-xs">
          {comparison && change != null ? (
            <>
              {isPositive ? (
                <ArrowUpRight className="size-3.5 text-emerald-600" />
              ) : (
                <ArrowDownRight className="size-3.5 text-rose-600" />
              )}

              <span
                className={
                  isPositive
                    ? "font-medium text-emerald-600"
                    : "font-medium text-rose-600"
                }
              >
                {Math.abs(change)}%
              </span>

              <span className="text-muted-foreground">
                compared to previous period
              </span>
            </>
          ) : comparison ? (
            <span className="text-muted-foreground">
              No previous-period baseline
            </span>
          ) : (
            <span className="text-muted-foreground">{description}</span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
