import {
  getPercentageChange,
  getPreviousPeriodStart,
} from "@/helpers/dashboard";
import { userRepository } from "@/repositories/user.repository";
import { CustomerDashboardStats } from "@/types/user.types";

export async function getCustomerStats(
  startDate: Date,
  endDate: Date,
): Promise<CustomerDashboardStats> {
  const previousStart = getPreviousPeriodStart(startDate, endDate);

  const [current, previous] = await Promise.all([
    userRepository.countNewCustomers(startDate, endDate),
    userRepository.countNewCustomers(previousStart, startDate),
  ]);

  const percentageChange = getPercentageChange(current, previous);

  return {
    customers: {
      current,
      previous,
      percentageChange,
    },
  };
}
