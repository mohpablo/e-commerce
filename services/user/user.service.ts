import { requireAdminPage } from "@/lib/admin";
import { ADMIN_TABLE_PAGE_SIZE } from "@/constants/admin";
import { adminTableResult } from "@/helpers/adminTable";
import type { AdminTableQuery } from "@/types/adminTable.type";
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

export async function getAdminCustomers(query: AdminTableQuery) {
  await requireAdminPage();
  const { items, total } = await userRepository.findAdminPage({
    ...query,
    pageSize: ADMIN_TABLE_PAGE_SIZE,
  });
  return adminTableResult(items, total);
}
