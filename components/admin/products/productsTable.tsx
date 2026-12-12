"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  Package,
  Pencil,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { LOW_STOCK_THRESHOLD } from "@/constants/product";
import { ProductAdminData } from "@/types/product.type";
import { formatDate, formatPrice } from "@/lib/format";
import { useProducts } from "@/contexts/productsContext";

type ProductsTableProps = {
  products: ProductAdminData[];
  page: number;
  total: number;
  totalPages: number;
  previousHref?: string;
  nextHref?: string;
};

export function ProductsTable({
  products,
  page,
  total,
  totalPages,
  previousHref,
  nextHref,
}: ProductsTableProps) {
  const { isPending, navigate } = useProducts();

  return (
    <div className="space-y-4">
      <p className="text-xs text-muted-foreground md:hidden">Scroll the table to see all columns.</p>
      <div
        className="relative min-w-0 overflow-hidden rounded-xl border bg-card"
        aria-busy={isPending}
      >
        {isPending && (
          <div
            className="absolute inset-0 z-20 flex items-center justify-center bg-background/60 backdrop-blur-[1px]"
            aria-live="polite"
          >
            <span className="sr-only">Updating inventory results</span>
            <LoaderCircle className="size-6 motion-safe:animate-spin text-muted-foreground" aria-hidden="true" />
          </div>
        )}

        <div
          className={`overflow-x-auto transition-opacity ${
            isPending ? "opacity-50" : "opacity-100"
          }`}
        >
          <Table aria-label="Product inventory">
            <TableHeader className="bg-muted/65">
              <TableRow>
                <TableHead className="min-w-52 px-4">Product</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {products.length > 0 ? (
                products.map((product) => (
                  <TableRow key={product.id}>
                    {/* Product */}
                    <TableCell className="px-4">
                      <div className="flex items-center gap-3">
                        <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-muted">
                          {product.images?.[0]?.url ? (
                            <Image
                              src={product.images[0].url}
                              alt={product.name}
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          ) : (
                            <Package className="size-5 text-muted-foreground" />
                          )}
                        </div>

                        <div className="min-w-0">
                          <Link href={`/admin/products/${product.id}/edit`} className="font-semibold underline-offset-4 hover:underline">{product.name}</Link>
                          <p className="truncate text-sm text-muted-foreground">
                            {product.slug}
                          </p>
                        </div>
                      </div>
                    </TableCell>

                    {/* Category */}
                    <TableCell>
                      <span className="text-sm">
                        {product.category?.name ?? "Uncategorized"}
                      </span>
                    </TableCell>

                    {/* Price */}
                    <TableCell className="font-medium tabular-nums">
                      {formatPrice(Number(product.price))}
                    </TableCell>

                    {/* Stock */}
                    <TableCell>
                      {product.stock <= 0 ? (
                        <Badge variant="destructive">Out of stock</Badge>
                      ) : product.stock <= LOW_STOCK_THRESHOLD ? (
                        <Badge
                          variant="outline"
                          className="border-amber-500/50 text-amber-800 dark:text-amber-300"
                        >
                          Low stock ({product.stock})
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="border-green-500/50 text-success"
                        >
                          {product.stock} in stock
                        </Badge>
                      )}
                    </TableCell>

                    {/* Status */}
                    <TableCell>
                      {product.archivedAt ? (
                        <Badge variant="secondary">Archived</Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="border-green-500/50 text-success"
                        >
                          Active
                        </Badge>
                      )}
                    </TableCell>

                    {/* Created */}
                    <TableCell className="whitespace-nowrap text-muted-foreground">
                      {formatDate(product.createdAt)}
                    </TableCell>

                    {/* Action */}
                    <TableCell className="text-right">
                      <Link
                        href={`/admin/products/${product.id}/edit`}
                        className={buttonVariants({
                          variant: "ghost",
                          size: "icon",
                        })}
                        aria-label={`Edit ${product.name}`}
                      >
                        <Pencil className="size-4" />
                      </Link>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="h-32 text-center text-muted-foreground"
                  >
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Package className="size-8 opacity-40" />
                      <p className="font-medium text-foreground">No products found</p>
                      <p className="whitespace-normal text-sm">Try another search or reset the filters.</p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Pagination */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          {total} {total === 1 ? "product" : "products"} · {products.length} on this page
        </p>

        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">
            Page {page} of {Math.max(totalPages, 1)}
          </span>

          <button
            type="button"
            disabled={!previousHref || isPending}
            onClick={() => previousHref && navigate(previousHref)}
            className={buttonVariants({
              variant: "outline",
              size: "icon",
            })}
            aria-label="Previous page"
          >
            <ChevronLeft className="size-4" />
          </button>

          <button
            type="button"
            disabled={!nextHref || isPending}
            onClick={() => nextHref && navigate(nextHref)}
            className={buttonVariants({
              variant: "outline",
              size: "icon",
            })}
            aria-label="Next page"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
