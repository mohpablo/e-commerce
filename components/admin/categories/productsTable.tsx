"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import {
  Archive, Eye, LoaderCircle, MoreHorizontal, Package, Pencil, RotateCcw,
} from "lucide-react";

import { AdminEmptyRow, AdminPagination, AdminResults } from "@/components/admin/AdminTable";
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
import type { InventoryQuery } from "@/components/admin/products/inventoryQuery";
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
      <AdminResults isPending={isPending} label="Updating inventory results">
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
                    <TableCell data-label="Product" className="px-4">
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
                    <TableCell data-label="Category">
                      <span className="text-sm">{product.category?.name ?? "Uncategorized"}</span>
                    </TableCell>

                    {/* Price */}
                    <TableCell data-label="Price" className="font-medium tabular-nums">
                      {formatPrice(Number(product.price))}
                    </TableCell>

                    {/* Stock */}
                    <TableCell data-label="Stock">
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
                    <TableCell data-label="Status">
                      {product.archivedAt ? (
                        <Badge variant="secondary">Archived</Badge>
                      ) : (
                        <Badge variant="outline" className="border-success/50 text-success">
                          Active
                        </Badge>
                      )}
                    </TableCell>

                    {/* Created */}
                    <TableCell data-label="Created" className="whitespace-nowrap text-muted-foreground">
                      {formatDate(product.createdAt)}
                    </TableCell>

                    {/* Action */}
                    <TableCell data-label="Actions" className="text-right">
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
                <AdminEmptyRow colSpan={7}
                  title={hasFilters ? "No products match your filters" : query.status === "archived" ? "No archived products" : query.status === "active" ? "No active products" : "No products in this category"}
                  description={hasFilters ? "Try another search or reset the filters." : query.status === "archived" ? "Archived products will appear here." : "Products assigned to this category will appear here."}>
                  {!hasFilters && query.status !== "archived" && <Link href="/admin/products/new" className={buttonVariants({ variant: "outline", className: "mt-2" })}>Add product</Link>}
                </AdminEmptyRow>
              )}
            </TableBody>
          </Table>
      </AdminResults>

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

      <AdminPagination page={page} totalPages={totalPages} total={total} count={products.length} isPending={isPending}
        previousHref={previousHref} nextHref={nextHref} navigate={navigate} singular="product" plural="products" />
    </div>
  );
}
