import { redirect } from "next/navigation";
import { CustomersTable } from "@/components/admin/customers/CustomersTable";
import { parseCustomersQuery, customersHref } from "@/components/admin/customers/customersQuery";
import { getAdminCustomers } from "@/services/user/user.service";

export default async function CustomersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const query = parseCustomersQuery(params);
  if (params.page !== undefined && params.page !== String(query.page)) redirect(customersHref(query));
  const data = await getAdminCustomers(query);
  if (query.page > data.totalPages) redirect(customersHref({ ...query, page: data.totalPages }));
  return <CustomersTable data={{ ...data, query }} />;
}
