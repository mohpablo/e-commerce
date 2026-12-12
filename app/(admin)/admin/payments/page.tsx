import { redirect } from "next/navigation";
import { PaymentsTable } from "@/components/admin/payments/PaymentsTable";
import { parsePaymentsQuery, paymentsHref } from "@/components/admin/payments/paymentsQuery";
import { getAdminPayments } from "@/services/payment/payment.service";

export default async function PaymentsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const query = parsePaymentsQuery(params);
  if (params.page !== undefined && params.page !== String(query.page)) redirect(paymentsHref(query));
  const data = await getAdminPayments(query);
  if (query.page > data.totalPages) redirect(paymentsHref({ ...query, page: data.totalPages }));
  return <PaymentsTable data={{ ...data, query }} />;
}
