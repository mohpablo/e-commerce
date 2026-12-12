import { AdminRowActions } from "@/components/admin/AdminTable";
import { Plus } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { CategoriesLayout, CategoriesEmptyRow } from "./CategoriesLayout";
import type { AdminCategoriesQuery } from "@/types/category.type";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate } from "@/lib/format";
import { getAdminCategories } from "@/services/category/category.service";

export function CategoriesTable({ data }: { data: Awaited<ReturnType<typeof getAdminCategories>> & { query: AdminCategoriesQuery } }) {
  return (
    <CategoriesLayout
      query={data.query}
      total={data.total}
      totalPages={data.totalPages}
      count={data.items.length}
      actions={<Link href="/admin/categories/new" className={buttonVariants()}><Plus /> Add category</Link>}
    >
      <Table aria-label="Categories">
        <TableHeader>
          <TableRow>
            <TableHead className="min-w-48">Category</TableHead>
            <TableHead className="min-w-56">Description</TableHead>
            <TableHead>Active products</TableHead>
            <TableHead>Created</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.items.length ? (
            data.items.map((item) => (
              <TableRow key={item.id}>
                <TableCell data-label="Category">
                  <div><p className="font-semibold">{item.name}</p>
                  <p className="text-sm text-muted-foreground">{item.slug}</p></div>
                </TableCell>
                <TableCell data-label="Description" className="max-w-80 whitespace-normal text-muted-foreground">
                  {item.description || "—"}
                </TableCell>
                <TableCell data-label="Active products" className="tabular-nums">
                  {item._count.products}
                </TableCell>
                <TableCell data-label="Created" className="whitespace-nowrap text-muted-foreground">
                  {formatDate(item.createdAt)}
                </TableCell>
                <TableCell data-label="Actions" className="text-right">
                  <AdminRowActions label={item.name} links={[
                    { label: "View category", href: `/admin/categories/${encodeURIComponent(item.id)}` },
                    { label: "Edit category", href: `/admin/categories/${encodeURIComponent(item.id)}/edit` },
                  ]} />
                </TableCell>
              </TableRow>
            ))
          ) : (
            <CategoriesEmptyRow query={data.query} colSpan={5} />
          )}
        </TableBody>
      </Table>
    </CategoriesLayout>
  );
}
