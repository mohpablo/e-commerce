type DashboardHeaderProps = {
  startDate: Date;
  endDate: Date;
};

export function DashboardHeader({ startDate, endDate }: DashboardHeaderProps) {
  return (
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Overview of your store&apos;s performance.
        </p>
      </div>

      <div className="text-sm text-muted-foreground">
        {startDate.toLocaleDateString("en-EG")} –{" "}
        {endDate.toLocaleDateString("en-EG")}
      </div>
    </div>
  );
}
