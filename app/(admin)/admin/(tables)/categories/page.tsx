import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  AdminTable,
  AdminEmptyRow,
} from "@/components/admin/tables/adminTable";
import { loadAdminTable } from "@/components/admin/tables/adminTableData";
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

export default async function CategoriesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const data = await loadAdminTable(
    "categories",
    searchParams,
    getAdminCategories,
  );
  return (
    <AdminTable
      kind="categories"
      query={data.query}
      total={data.total}
      totalPages={data.totalPages}
      count={data.items.length}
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
                    <Link
                      className={buttonVariants({ variant: "ghost" })}
                      href={`/admin/products?categoryId=${encodeURIComponent(item.id)}`}
                      aria-label={`View products in ${item.name}`}
                    >
                      Products
                    </Link>
                    <Link
                      className={buttonVariants({
                        variant: "ghost",
                        size: "icon",
                      })}
                      href={`/categories/${encodeURIComponent(item.slug)}`}
                      aria-label={`View ${item.name} in store`}
                    >
                      <ArrowUpRight />
                    </Link>
                  </div>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <AdminEmptyRow kind="categories" query={data.query} colSpan={5} />
          )}
        </TableBody>
      </Table>
    </AdminTable>
  );
}
