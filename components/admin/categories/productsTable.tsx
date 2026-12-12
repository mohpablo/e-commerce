"use client";

import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import {
  Archive, ChevronLeft, ChevronRight, Eye, LoaderCircle, MoreHorizontal, Package, Pencil, RotateCcw,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  AlertDialog, AlertDialogClose, AlertDialogContent, AlertDialogDescription, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { setProductArchivedAction } from "@/app/actions/product.action";
import { getFirstError } from "@/helpers/errors";
import type { InventoryQuery } from "@/components/admin/categories/categoryInventoryQuery";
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
import { useCategories } from "@/contexts/categoriesContext";

type CategoryProductsTableProps = {
  query: InventoryQuery;
  products: ProductAdminData[];
  page: number;
  total: number;
  totalPages: number;
  previousHref?: string;
  nextHref?: string;
};

export function CategoryProductsTable({
  query,
  products,
  page,
  total,
  totalPages,
  previousHref,
  nextHref,
}: CategoryProductsTableProps) {
  const { isPending, navigate, feedback, setFeedback } = useCategories();
  const [selected, setSelected] = useState<{
    id: string; name: string; archived: boolean;
  } | null>(null);
  const [dialogError, setDialogError] = useState<string>();
  const [isSaving, startSaving] = useTransition();
  const savingRef = useRef(false);
  const hasFilters = Boolean(
    query.q || query.stock || query.sort !== "newest",
  );

  function changeStatus() {
    if (!selected || savingRef.current) return;
    const product = selected;
    savingRef.current = true;
    setDialogError(undefined);
    setFeedback(null);
    startSaving(async () => {
      try {
        const result = await setProductArchivedAction({
          productId: product.id,
          archived: !product.archived,
        });
        if (!result.success) {
          setDialogError(
            getFirstError(result.errors) ?? "Unable to update the product status.",
          );
          return;
        }
        setSelected(null);
        setFeedback(
          `${product.name} ${product.archived ? "restored" : "archived"} successfully.`,
        );
      } catch {
        setDialogError(
          "Unable to update the product status. Refresh the table before trying again.",
        );
      } finally {
        savingRef.current = false;
      }
    });
  }

  return (
    <div className="space-y-4">
      {feedback && (
        <div
          role="status"
          className="rounded-lg border border-success/30 bg-success/5 px-4 py-3 text-sm text-success"
        >
          {feedback}
        </div>
      )}
      <p className="text-xs text-muted-foreground md:hidden">
        Scroll the table to see all columns.
      </p>
      <div
        className="rounded-xl border bg-card [&_thead]:bg-muted [&_td]:py-3 relative min-w-0 overflow-hidden"
        aria-busy={isPending}
      >
        {isPending && (
          <div
            className="absolute inset-0 z-20 flex items-center justify-center bg-background/60 backdrop-blur-[1px]"
            aria-live="polite"
          >
            <span className="sr-only">Updating inventory results</span>
            <LoaderCircle
              className="size-6 motion-safe:animate-spin text-muted-foreground"
              aria-hidden="true"
            />
          </div>
        )}

        <div className={cn("overflow-x-auto transition-opacity", isPending && "opacity-50")}>
          <Table aria-label="Product inventory">
            <TableHeader>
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
                          <Link
                            href={`/admin/products/${product.id}/edit`}
                            className="font-semibold underline-offset-4 hover:underline"
                          >
                            {product.name}
                          </Link>
                          <p className="truncate text-sm text-muted-foreground">{product.slug}</p>
                        </div>
                      </div>
                    </TableCell>

                    {/* Category */}
                    <TableCell>
                      <span className="text-sm">{product.category?.name ?? "Uncategorized"}</span>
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
                        <Badge variant="outline" className="border-highlight/50 text-foreground">
                          Low stock ({product.stock})
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="border-success/50 text-success">
                          {product.stock} in stock
                        </Badge>
                      )}
                    </TableCell>

                    {/* Status */}
                    <TableCell>
                      {product.archivedAt ? (
                        <Badge variant="secondary">Archived</Badge>
                      ) : (
                        <Badge variant="outline" className="border-success/50 text-success">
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
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={<Button variant="ghost" size="icon" aria-label={`Actions for ${product.name}`} disabled={isPending || isSaving} />}
                        >
                          <MoreHorizontal className="size-4" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem render={<Link href={`/admin/products/${product.id}`} />}><Eye /> View</DropdownMenuItem>
                          <DropdownMenuItem
                            render={<Link href={`/admin/products/${product.id}/edit`} />}
                          >
                            <Pencil /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            variant={product.archivedAt ? "default" : "destructive"}
                            onClick={() => {
                              setDialogError(undefined);
                              setFeedback(null);
                              setSelected({
                                id: product.id,
                                name: product.name,
                                archived: Boolean(product.archivedAt),
                              });
                            }}
                          >
                            {product.archivedAt ? <RotateCcw /> : <Archive />}
                            {product.archivedAt ? "Restore" : "Archive"}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Package className="size-8 opacity-40" />
                      <p className="font-medium text-foreground">
                        {hasFilters
                          ? "No products match your filters"
                          : query.status === "archived" ? "No archived products" : query.status === "active" ? "No active products" : "No products in this category"}
                      </p>
                      <p className="whitespace-normal text-sm">
                        {hasFilters
                          ? "Try another search or reset the filters."
                          : query.status === "archived"
                            ? "Archived products will appear here."
                            : "Products assigned to this category will appear here."}
                      </p>
                      {!hasFilters && query.status !== "archived" && (
                        <Link href="/admin/products/new" className={buttonVariants({ variant: "outline", className: "mt-2" })}>
                          Add product
                        </Link>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <AlertDialog
        open={selected !== null}
        onOpenChange={(open) => { if (!open && !isSaving) setSelected(null); }}
      >
        <AlertDialogContent>
          <AlertDialogTitle>{selected?.archived ? "Restore product?" : "Archive product?"}</AlertDialogTitle>
          <AlertDialogDescription>
            {selected?.archived
              ? `Restore ${selected.name} to the active inventory and storefront?`
              : `Archive ${selected?.name}? It will be hidden from the storefront and unavailable for new purchases. You can restore it later.`}
          </AlertDialogDescription>
          {dialogError && (
            <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
              {dialogError}
            </p>
          )}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <AlertDialogClose render={<Button variant="outline" disabled={isSaving} />}>Cancel</AlertDialogClose>
            <Button
              type="button"
              variant={selected?.archived ? "default" : "destructive"}
              disabled={isSaving}
              onClick={changeStatus}
            >
              {isSaving && <LoaderCircle className="motion-safe:animate-spin" aria-hidden="true" />}
              {isSaving ? "Saving..." : selected?.archived ? "Restore product" : "Archive product"}
            </Button>
          </div>
        </AlertDialogContent>
      </AlertDialog>

      {/* Pagination */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          {total} {total === 1 ? "product" : "products"} · {products.length} on this page
        </p>

        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">
            Page {page} of {Math.max(totalPages, 1)}
          </span>

          <Button
            type="button"
            disabled={!previousHref || isPending}
            onClick={() => previousHref && navigate(previousHref)}
            variant="outline"
            size="icon"
            aria-label="Previous page"
          >
            <ChevronLeft className="size-4" />
          </Button>

          <Button
            type="button"
            disabled={!nextHref || isPending}
            onClick={() => nextHref && navigate(nextHref)}
            variant="outline"
            size="icon"
            aria-label="Next page"
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
