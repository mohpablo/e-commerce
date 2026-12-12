import { AdminResults, AdminRowActions } from "@/components/admin/AdminTable";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";

import { Badge } from "@/components/ui/badge";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { LowStockStats } from "@/types/product.type";

type LowStockProductsProps = {
  stats: LowStockStats;
};

export function LowStockProducts({ stats }: LowStockProductsProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Low Stock Products</CardTitle>
          <CardDescription>
            Products with {stats.threshold} or fewer units remaining
          </CardDescription>
        </div>

        <div className="flex flex-wrap items-center gap-2"><Badge variant="destructive">{stats.count} products</Badge><Link href="/admin/products" className="text-sm font-medium text-primary hover:underline">View inventory</Link></div>
      </CardHeader>

      <CardContent>
        {stats.products.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-8 text-muted-foreground">
            <AlertTriangle className="size-6" />
            <p className="text-sm">No low-stock products.</p>
          </div>
        ) : (
          <AdminResults isPending={false}>
            <Table aria-label="Low stock products">
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Stock remaining</TableHead>
                  <TableHead>Condition</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {stats.products.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell data-label="Product" className="font-medium">{product.name}</TableCell>

                    <TableCell data-label="Stock remaining">{product.stock}</TableCell>

                    <TableCell data-label="Condition">
                      <Badge
                        variant="outline"
                        className={
                          product.stock === 0
                            ? "border-destructive/30 bg-destructive/10 text-destructive"
                            : "border-highlight/30 bg-highlight/10 text-foreground"
                        }
                      >
                        {product.stock === 0 ? "Out of stock" : "Low stock"}
                      </Badge>
                    </TableCell>
                    <TableCell data-label="Actions" className="text-right"><AdminRowActions label={product.name} links={[{ label: "View product", href: `/admin/products/${encodeURIComponent(product.id)}` }, { label: "Edit product", href: `/admin/products/${encodeURIComponent(product.id)}/edit` }]} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </AdminResults>
        )}
      </CardContent>
    </Card>
  );
}
