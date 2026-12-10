import { userRepository } from "@/repositories/user.repository";
import { CustomerDashboardStats } from "@/types/user.types";

export async function getCustomerStats(
  startDate: Date,
  endDate: Date,
): Promise<CustomerDashboardStats> {
  if (startDate >= endDate) {
    throw new Error("Invalid date range");
  }

  const duration = endDate.getTime() - startDate.getTime();
  const previousStart = new Date(startDate.getTime() - duration);

  const [current, previous] = await Promise.all([
    userRepository.countNewCustomers(startDate, endDate),
    userRepository.countNewCustomers(previousStart, startDate),
  ]);

  const percentageChange =
    previous === 0
      ? current === 0
        ? 0
        : null
      : Number((((current - previous) / previous) * 100).toFixed(2));

  return {
    customers: {
      current,
      previous,
      percentageChange,
    },
  };
}
