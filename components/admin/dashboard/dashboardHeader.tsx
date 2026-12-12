import { CalendarDays } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

type DashboardHeaderProps = {
  startDate: Date;
  endDate: Date;
};

export function DashboardHeader({ startDate, endDate }: DashboardHeaderProps) {
  const dates = new Intl.DateTimeFormat("en-EG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
      <div>
        <p className="font-mono text-[0.6875rem] font-medium uppercase tracking-widest text-muted-foreground mb-2">
          Performance / Overview
        </p>
        <h1 className="text-4xl font-semibold tracking-tighter text-balance [overflow-wrap:anywhere] sm:text-5xl lg:text-6xl">
          Dashboard
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Sales, orders and inventory at a glance.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
      <div className="border bg-card text-muted-foreground inline-flex items-center gap-2 rounded-md px-3 py-2 text-xs font-medium">
        <CalendarDays size={16} aria-hidden="true" /> {dates.formatRange(startDate, endDate)}
      </div>
      <Link href="/admin/orders" className={buttonVariants({ variant: "outline" })}>View orders</Link>
      <Link href="/admin/products" className={buttonVariants({ variant: "outline" })}>View inventory</Link>
      </div>
    </header>
  );
}
