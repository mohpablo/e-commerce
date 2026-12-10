import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";
import { TopProduct } from "@/types/order.type";
import { formatNumber } from "@/lib/format";

type TopProductsProps = {
  products: TopProduct[];
};

export function TopProducts({ products }: TopProductsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Top Products</CardTitle>
        <CardDescription>
          Best-selling products during this period
        </CardDescription>
      </CardHeader>

      <CardContent>
        <div className="space-y-4">
          {products.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No product sales found.
            </p>
          ) : (
            products.map((product, index) => (
              <div
                key={product.productId}
                className="flex items-center justify-between gap-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-sm font-semibold">
                    {index + 1}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {product.productName}
                    </p>

                    <p className="text-xs text-muted-foreground">
                      {formatNumber(product.quantity)} units sold
                    </p>
                  </div>
                </div>

                <Badge variant="secondary">
                  {formatNumber(product.quantity)}
                </Badge>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
