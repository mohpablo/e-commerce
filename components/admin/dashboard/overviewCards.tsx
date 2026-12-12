
import type { OrderDashboardStats } from "@/types/order.type";
import type { PaymentDashboardStats } from "@/types/payment.type";
import type { LowStockStats } from "@/types/product.type";
import type { CustomerDashboardStats } from "@/types/user.types";

import {
  Wallet,
  ShoppingBag,
  Users,
  Package,
  Clock,
  CreditCard,
} from "lucide-react";

import { MetricCard } from "./metricCard";
import { formatPrice, formatNumber } from "@/lib/format";

type OverviewCardsProps = {
  payment: PaymentDashboardStats;
  orders: OrderDashboardStats;
  products: LowStockStats;
  customers: CustomerDashboardStats;
};

export function OverviewCards({
  payment,
  orders,
  products,
  customers,
}: OverviewCardsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <MetricCard
        title="Total Revenue"
        featured
        value={formatPrice(payment.revenue.current / 100)}
        description="Successful payment revenue"
        icon={Wallet}
        comparison={payment.revenue}
      />

      <MetricCard
        title="Total Orders"
        value={formatNumber(orders.orders.current)}
        description="Orders during this period"
        icon={ShoppingBag}
        comparison={orders.orders}
      />

      <MetricCard
        title="New Customers"
        value={formatNumber(customers.customers.current)}
        description="New registered customers"
        icon={Users}
        comparison={customers.customers}
      />

      <MetricCard
        title="Low Stock"
        value={formatNumber(products.count)}
        description={`Products with stock ≤ ${products.threshold}`}
        icon={Package}
      />

      <MetricCard
        title="Pending Orders"
        value={formatNumber(orders.pendingOrders)}
        description={`${orders.stuckPendingOrders} pending for over 24 hours`}
        icon={Clock}
      />

      <MetricCard
        title="Failed Payments"
        value={formatNumber(payment.failedPayments)}
        description="Failed payment attempts"
        icon={CreditCard}
      />
    </div>
  );
}
