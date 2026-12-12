import { CalendarDays } from "lucide-react";

type DashboardHeaderProps = {
  startDate: Date;
  endDate: Date;
};

export function DashboardHeader({ startDate, endDate }: DashboardHeaderProps) {
  const dates = new Intl.DateTimeFormat("en-EG", { day: "numeric", month: "short", year: "numeric" });

  return (
    <header className="flex flex-wrap items-end justify-between gap-4 border-b border-(--admin-panel-line) pb-5">
      <div>
        <p className="admin-kicker mb-2">Performance / Overview</p>
        <h1 className="admin-title">Dashboard</h1>
        <p className="mt-2 text-sm text-(--admin-subtle)">Sales, orders and inventory at a glance.</p>
      </div>
      <div className="admin-period inline-flex items-center gap-2 rounded-md px-3 py-2 text-xs font-medium">
        <CalendarDays size={16} aria-hidden="true" /> {dates.formatRange(startDate, endDate)}
      </div>
    </header>
  );
}
