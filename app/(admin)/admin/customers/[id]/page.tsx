import { notFound } from "next/navigation";
import { CustomerDetails } from "@/components/admin/customers/CustomerDetails";
import { getAdminCustomerById } from "@/services/user/user.service";
import { getAdminCustomerOrders } from "@/services/order/order.service";
export default async function CustomerDetailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ page?: string | string[] }> }) {
  const { id } = await params;
  const customer = await getAdminCustomerById(id);
  if (!customer) notFound();
  const raw = (await searchParams).page;
  const requested = typeof raw === "string" && /^[1-9]\d*$/.test(raw) && Number(raw) <= 1000000 ? Number(raw) : 1;
  const data = await getAdminCustomerOrders(id, requested);
  return <CustomerDetails customer={customer} data={data} />;
}
