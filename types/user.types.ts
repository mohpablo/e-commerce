import type { PeriodComparison } from "@/types/dashboard.types";

export type CustomerDashboardStats = {
  customers: PeriodComparison;
};

export type AdminCustomersQuery = {
  page: number;
  q: string;
  status: string;
  sort: string;
};

export type AdminCustomersRepositoryQuery = AdminCustomersQuery & { pageSize: number };
