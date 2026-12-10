import { DashboardHeader } from "@/components/admin/dashboard/dashboardHeader";
import { LowStockProducts } from "@/components/admin/dashboard/lowStockProducts";
import { OrdersByStatus } from "@/components/admin/dashboard/ordersByStatus";
import { OverviewCards } from "@/components/admin/dashboard/overviewCards";
import { RecentOrders } from "@/components/admin/dashboard/recentOrders";
import { RevenueChart } from "@/components/admin/dashboard/revenueChart";
import { TopProducts } from "@/components/admin/dashboard/topProducts";
import { getOrderDashboardStats } from "@/services/order/order.service";
import { getPaymentDashboardStats } from "@/services/payment/payment.service";
import { getLowStockStats } from "@/services/product/product.service";
import { getCustomerStats } from "@/services/user/user.service";

export default async function AdminPage() {
  const endDate = new Date();
  const startDate = new Date();

  startDate.setDate(startDate.getDate() - 30);

  const [paymentStats, orderStats, productStats, userStats] = await Promise.all(
    [
      getPaymentDashboardStats(startDate, endDate),
      getOrderDashboardStats(startDate, endDate),
      getLowStockStats(),
      getCustomerStats(startDate, endDate),
    ],
  );

  return (
    <main className="flex flex-col gap-6 p-4 md:p-6 lg:p-8">
      <DashboardHeader startDate={startDate} endDate={endDate} />

      <OverviewCards
        payment={paymentStats}
        orders={orderStats}
        products={productStats}
        customers={userStats}
      />

      <section className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <RevenueChart data={paymentStats.dailyRevenue} />

        <OrdersByStatus data={orderStats.ordersByStatus} />
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <RecentOrders orders={orderStats.recentOrders} />

        <TopProducts products={orderStats.topProducts} />
      </section>

      <LowStockProducts stats={productStats} />
    </main>
  );
}
