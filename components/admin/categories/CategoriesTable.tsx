import Link from "next/link";
import { Plus } from "lucide-react";
import { CategoriesLayout, CategoriesEmptyRow } from "./CategoriesLayout";
import type { AdminCategoriesQuery } from "@/types/category.type";
import { buttonVariants } from "@/components/ui/button";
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
    >
      <div className="flex justify-end p-4"><Link href="/admin/categories/new" className={buttonVariants()}><Plus /> Add category</Link></div>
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
                <TableCell>
                  <p className="font-semibold">{item.name}</p>
                  <p className="text-sm text-muted-foreground">{item.slug}</p>
                </TableCell>
                <TableCell className="max-w-80 whitespace-normal text-muted-foreground">
                  {item.description || "—"}
                </TableCell>
                <TableCell className="tabular-nums">
                  {item._count.products}
                </TableCell>
                <TableCell className="whitespace-nowrap text-muted-foreground">
                  {formatDate(item.createdAt)}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Link className={buttonVariants({ variant: "ghost" })} href={`/admin/categories/${encodeURIComponent(item.id)}`} aria-label={`View ${item.name}`}>
                      View
                    </Link>
                    <Link className={buttonVariants({ variant: "ghost" })} href={`/admin/categories/${encodeURIComponent(item.id)}/edit`} aria-label={`Edit ${item.name}`}>
                      Edit
                    </Link>
                  </div>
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
