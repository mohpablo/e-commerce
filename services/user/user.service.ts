import { requireAdminPage } from "@/lib/admin";
import { ADMIN_TABLE_PAGE_SIZE } from "@/constants/admin";
import { adminTableResult } from "@/helpers/adminTable";
import type { AdminCustomersQuery } from "@/types/user.type";
import {
  getPercentageChange,
  getPreviousPeriodStart,
} from "@/helpers/dashboard";
import { paymentRepository } from "@/repositories/payment.repository";
import { userRepository } from "@/repositories/user.repository";
import { CustomerDashboardStats } from "@/types/user.type";

export async function getCustomerStats(
  startDate: Date,
  endDate: Date,
): Promise<CustomerDashboardStats> {
  await requireAdminPage();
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

export async function getAdminCustomers(query: AdminCustomersQuery) {
  await requireAdminPage();
  const { items, total } = await userRepository.findAdminPage({
    ...query,
    pageSize: ADMIN_TABLE_PAGE_SIZE,
  });
  const totals = await paymentRepository.getSuccessfulSpendByCustomers(items.map((item) => item.id));
  return adminTableResult(
    items.map((item) => ({
      ...item,
      spending: totals.filter((entry) => entry.userId === item.id).map((entry) => ({ currency: entry.currency, amount: Number(entry.amountCents) / 100 })),
    })),
    total,
  );
}


export async function getAdminCustomerById(id: string) {
  await requireAdminPage();
  const customer = await userRepository.findAdminCustomerById(id);
  if (!customer) return null;
  const totals = await paymentRepository.getSuccessfulSpendByCustomers([id]);
  return { ...customer, spending: totals.map((entry) => ({ currency: entry.currency, amount: Number(entry.amountCents) / 100 })) };
}
