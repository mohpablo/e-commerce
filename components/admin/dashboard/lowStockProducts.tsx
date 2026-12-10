import { AlertTriangle } from "lucide-react";

import { Badge } from "@/components/ui/badge";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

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

        <Badge variant="destructive">{stats.count} products</Badge>
      </CardHeader>

      <CardContent>
        {stats.products.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-8 text-muted-foreground">
            <AlertTriangle className="size-6" />
            <p className="text-sm">No low-stock products.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Stock remaining</TableHead>
                  <TableHead>Condition</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {stats.products.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell className="font-medium">
                      {product.name}
                    </TableCell>

                    <TableCell>{product.stock}</TableCell>

                    <TableCell>
                      <Badge
                        variant="outline"
                        className={
                          product.stock === 0
                            ? "border-rose-500/30 bg-rose-500/10 text-rose-700"
                            : "border-amber-500/30 bg-amber-500/10 text-amber-700"
                        }
                      >
                        {product.stock === 0 ? "Out of stock" : "Low stock"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
