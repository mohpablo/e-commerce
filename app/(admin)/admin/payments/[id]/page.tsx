import { notFound } from "next/navigation";
import { PaymentDetails } from "@/components/admin/payments/PaymentDetails";
import { getAdminPaymentById } from "@/services/payment/payment.service";
export default async function PaymentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const payment = await getAdminPaymentById(id);
  if (!payment) notFound();
  return <PaymentDetails payment={payment} />;
}
