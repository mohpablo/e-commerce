export const egpFormatter = new Intl.NumberFormat("en-EG", {
  style: "currency",
  currency: "EGP",
  maximumFractionDigits: 2,
});

const numberFormatter = new Intl.NumberFormat("en-EG");

export const formatPrice = (price: number) => egpFormatter.format(price);

export const formatNumber = (value: number) => numberFormatter.format(value);

export function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-EG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Cairo",
  }).format(date);
}

export function formatChartDate(date: string) {
  return new Intl.DateTimeFormat("en-EG", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

export function formatCurrency(amount: number, currency: string) {
  const code = currency.toUpperCase();
  try {
    return new Intl.NumberFormat("en-EG", {
      style: "currency",
      currency: code,
      currencyDisplay: "code",
    }).format(amount);
  } catch {
    return `${numberFormatter.format(amount)} ${currency}`;
  }
}
