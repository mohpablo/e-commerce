"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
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
};

export function ProductsTable({
  products,
  page,
  total,
  totalPages,
}: ProductsTableProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const { isPending, startNavigation } = useProducts();

  function navigateToPage(nextPage: number) {
    const params = new URLSearchParams(searchParams.toString());

    if (nextPage <= 1) {
      params.delete("page");
    } else {
      params.set("page", String(nextPage));
    }

    const query = params.toString();
    const url = query ? `${pathname}?${query}` : pathname;

    startNavigation(() => {
      router.replace(url, { scroll: false });
    });
  }

  return (
    <div className="space-y-4">
      <div
        className="relative overflow-hidden rounded-lg border"
        aria-busy={isPending}
      >
        {isPending && (
          <div
            className="absolute inset-0 z-20 flex items-center justify-center bg-background/60 backdrop-blur-[1px]"
            aria-live="polite"
          >
            <LoaderCircle className="size-6 animate-spin text-muted-foreground" />
          </div>
        )}

        <div
          className={`overflow-x-auto transition-opacity ${
            isPending ? "opacity-50" : "opacity-100"
          }`}
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="min-w-65">Product</TableHead>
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
                    <TableCell>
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
                          <p className="truncate font-medium">{product.name}</p>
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
                    <TableCell className="font-medium">
                      {formatPrice(Number(product.price))}
                    </TableCell>

                    {/* Stock */}
                    <TableCell>
                      {product.stock <= 0 ? (
                        <Badge variant="destructive">Out of stock</Badge>
                      ) : product.stock <= LOW_STOCK_THRESHOLD ? (
                        <Badge
                          variant="outline"
                          className="border-amber-500/50 text-amber-600"
                        >
                          Low stock ({product.stock})
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="border-green-500/50 text-green-600"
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
                          className="border-green-500/50 text-green-600"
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
                      <p>No products found.</p>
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
          Showing {products.length} of {total} products
        </p>

        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">
            Page {page} of {Math.max(totalPages, 1)}
          </span>

          <button
            type="button"
            disabled={page <= 1 || isPending}
            onClick={() => navigateToPage(page - 1)}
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
            disabled={page >= totalPages || totalPages === 0 || isPending}
            onClick={() => navigateToPage(page + 1)}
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
