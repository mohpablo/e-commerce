export function getPreviousPeriodStart(startDate: Date, endDate: Date): Date {
  if (startDate >= endDate) {
    throw new Error("Invalid date range");
  }

  return new Date(
    startDate.getTime() - (endDate.getTime() - startDate.getTime()),
  );
}

export function getPercentageChange(
  current: number,
  previous: number,
): number | null {
  if (previous === 0) {
    return current === 0 ? 0 : null;
  }

  return Number((((current - previous) / previous) * 100).toFixed(2));
}

export function getDailyRevenueChart(
  startDate: Date,
  endDate: Date,
  dailyRevenue: Array<{ date: string; revenue: number }>,
): Array<{ date: string; revenue: number }> {
  const revenueMap = new Map(
    dailyRevenue.map((item) => [item.date, item.revenue]),
  );
  const chartData = [];
  const date = new Date(startDate);
  date.setUTCHours(0, 0, 0, 0);

  while (date < endDate) {
    const day = date.toISOString().split("T")[0];
    chartData.push({ date: day, revenue: revenueMap.get(day) ?? 0 });
    date.setUTCDate(date.getUTCDate() + 1);
  }

  return chartData;
}
