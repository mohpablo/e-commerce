import Link from "next/link";
import { ChevronLeft, ChevronRight, Package, Pencil } from "lucide-react";

import type { ProductAdminData } from "@/types/product.type";

import { formatPrice, formatDate } from "@/lib/format";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Image from "next/image";

type ProductsTableProps = {
  products: ProductAdminData[];
  page: number;
  total: number;
  totalPages: number;
  searchParams: {
    q?: string;
    categoryId?: string;
    stock?: string;
    status?: string;
    sort?: string;
  };
};

export function ProductsTable({
  products,
  page,
  total,
  totalPages,
  searchParams,
}: ProductsTableProps) {
  const query = new URLSearchParams();

  Object.entries(searchParams).forEach(([key, value]) => {
    if (value) {
      query.set(key, value);
    }
  });

  const previousParams = new URLSearchParams(query);
  previousParams.set("page", String(page - 1));

  const nextParams = new URLSearchParams(query);
  nextParams.set("page", String(page + 1));

  return (
    <div className="space-y-4">
      {/* Results count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {total} {total === 1 ? "product" : "products"} found
        </p>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="min-w-60">Product</TableHead>

              <TableHead>Category</TableHead>

              <TableHead>Price</TableHead>

              <TableHead>Stock</TableHead>

              <TableHead>Status</TableHead>

              <TableHead>Created</TableHead>

              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {products.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-48 text-center">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Package className="size-9 text-muted-foreground" />

                    <p className="font-medium">No products found</p>

                    <p className="text-sm text-muted-foreground">
                      Try changing your filters or add a new product.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              products.map((product) => (
                <TableRow key={product.id}>
                  {/* Product */}
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-muted">
                        {product.images[0] ? (
                          <Image
                            src={product.images[0].url}
                            alt={product.images[0].alt ?? product.name}
                            width={48}
                            height={48}
                            sizes="48px"
                            className="size-full object-cover"
                          />
                        ) : (
                          <Package className="size-5 text-muted-foreground" />
                        )}
                      </div>

                      <div className="min-w-0 space-y-1">
                        <p className="max-w-48 truncate text-sm font-medium">
                          {product.name}
                        </p>

                        <p className="max-w-48 truncate text-xs text-muted-foreground">
                          {product.slug}
                        </p>
                      </div>
                    </div>
                  </TableCell>

                  {/* Category */}
                  <TableCell>
                    <span className="text-sm">{product.category.name}</span>
                  </TableCell>

                  {/* Price */}
                  <TableCell className="font-medium tabular-nums">
                    {formatPrice(Number(product.price))}
                  </TableCell>

                  {/* Stock */}
                  <TableCell>
                    <div className="space-y-1">
                      <p className="font-medium tabular-nums">
                        {product.stock}
                      </p>

                      {product.stock === 0 ? (
                        <Badge variant="destructive">Out of stock</Badge>
                      ) : product.stock <= 5 ? (
                        <Badge variant="secondary">Low stock</Badge>
                      ) : (
                        <Badge variant="outline">In stock</Badge>
                      )}
                    </div>
                  </TableCell>

                  {/* Status */}
                  <TableCell>
                    {product.archivedAt ? (
                      <Badge variant="secondary">Archived</Badge>
                    ) : (
                      <Badge variant="outline">Active</Badge>
                    )}
                  </TableCell>

                  {/* Created */}
                  <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                    {formatDate(product.createdAt)}
                  </TableCell>

                  {/* Actions */}
                  <TableCell className="text-right">
                    <Link
                      href={`/admin/products/${product.id}/edit`}
                      aria-label={`Edit ${product.name}`}
                      className={buttonVariants({
                        variant: "ghost",
                        size: "icon",
                      })}
                    >
                      <Pencil className="size-4" />
                    </Link>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          Page {page} of {totalPages}
        </p>

        <div className="flex items-center gap-2">
          <Link
            href={`/admin/products?${previousParams.toString()}`}
            aria-disabled={page <= 1}
            tabIndex={page <= 1 ? -1 : undefined}
            className={buttonVariants({
              variant: "outline",
              size: "sm",
              className: page <= 1 ? "pointer-events-none opacity-50" : "",
            })}
          >
            <ChevronLeft />
            Previous
          </Link>

          <Link
            href={`/admin/products?${nextParams.toString()}`}
            aria-disabled={page >= totalPages}
            tabIndex={page >= totalPages ? -1 : undefined}
            className={buttonVariants({
              variant: "outline",
              size: "sm",
              className:
                page >= totalPages ? "pointer-events-none opacity-50" : "",
            })}
          >
            Next
            <ChevronRight />
          </Link>
        </div>
      </div>
    </div>
  );
}
