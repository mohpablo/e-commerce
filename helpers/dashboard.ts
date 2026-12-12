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
