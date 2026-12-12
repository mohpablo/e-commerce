import { notFound } from "next/navigation";
import { OrderDetails } from "@/components/admin/orders/OrderDetails";
import { getAdminOrderById } from "@/services/order/order.service";
export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await getAdminOrderById(id);
  if (!order) notFound();
  return <OrderDetails order={order} />;
}
