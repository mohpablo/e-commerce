import { OrderStatus, Prisma } from "@/lib/generated/prisma/client";
import { PeriodComparison } from "./dashboard.type";

export type CreateOrderData = Prisma.OrderUncheckedCreateInput;

export type OrderStatusCount = {
  status: OrderStatus;
  count: number;
};

export type RecentOrder = {
  id: string;
  shippingName: string;
  total: number;
  status: OrderStatus;
  createdAt: Date;
};

export type TopProduct = {
  productId: string;
  productName: string;
  quantity: number;
};

export type OrderDashboardStats = {
  orders: PeriodComparison;
  ordersByStatus: OrderStatusCount[];
  pendingOrders: number;
  stuckPendingOrders: number;
  recentOrders: RecentOrder[];
  topProducts: TopProduct[];
};

export type AdminOrdersQuery = {
  page: number;
  q: string;
  status: string;
  sort: string;
  customerId: string;
  orderId: string;
};

export type AdminOrdersRepositoryQuery = AdminOrdersQuery & { pageSize: number };
