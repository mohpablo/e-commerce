import { redirect } from "next/navigation";
import {
  adminTableHref,
  parseAdminTableQuery,
  type AdminTableKind,
} from "./adminTableQuery";
import type { AdminTableQuery } from "@/types/adminTable.type";

type SearchParams = Record<string, string | string[] | undefined>;

export async function loadAdminTable<T>(
  kind: AdminTableKind,
  searchParams: Promise<SearchParams>,
  load: (
    query: AdminTableQuery,
  ) => Promise<{ items: T[]; total: number; totalPages: number }>,
) {
  const params = await searchParams;
  const query = parseAdminTableQuery(kind, params);
  if (params.page !== undefined && params.page !== String(query.page))
    redirect(adminTableHref(kind, query));
  const result = await load(query);
  if (query.page > result.totalPages)
    redirect(adminTableHref(kind, { ...query, page: result.totalPages }));
  return { query, ...result };
}
