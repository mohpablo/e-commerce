import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import type { ProductCardData } from "@/types/product.type";
import { AddToCartButton } from "@/components/cart/addToCartButton";
import { ProductCardVisual } from "./productCardVisual";
import { formatPrice } from "@/lib/format";

export function ProductCard({ product }: { product: ProductCardData }) {
  const [primary, secondary] = product.images;
  const soldOut = product.stock === 0;
  const lowStock = product.stock > 0 && product.stock <= 5;
  const href = `/products/${product.slug}`;

  return (
    <article className="min-w-0">
      <Card className="h-full gap-0 py-0">
        <Link
          href={href}
          aria-label={`View ${product.name}`}
          className="group relative block aspect-[4/4.6] overflow-hidden rounded-t-xl bg-muted focus-visible:ring-inset"
        >
          {primary ? (
            <ProductCardVisual
              primary={primary}
              secondary={secondary}
              productName={product.name}
              soldOut={soldOut}
            />
          ) : (
            <div className="grid size-full place-items-center text-sm">No image</div>
          )}
          {(soldOut || lowStock) && (
            <Badge variant="secondary" className="absolute top-2 left-2">
              {soldOut ? "Sold out" : `Only ${product.stock} left`}
            </Badge>
          )}
          <span
            className="absolute right-2 bottom-2 grid size-8 place-items-center rounded-full bg-background text-foreground"
            aria-hidden="true"
          >
            <ArrowUpRight size={16} />
          </span>
        </Link>
        <div className="flex flex-1 flex-col items-start gap-2 p-3 sm:p-4">
          <Link
            className="max-w-full text-muted-foreground hover:underline [overflow-wrap:anywhere] font-mono text-[0.6875rem] font-medium uppercase tracking-widest"
            href={`/categories/${product.category.slug}`}
          >
            {product.category.name}
          </Link>
          <Link className="max-w-full hover:underline" href={href}>
            <h3 className="text-base font-semibold leading-tight tracking-tight [overflow-wrap:anywhere] sm:text-lg">
              {product.name}
            </h3>
          </Link>
          <p className="text-sm font-medium tabular-nums">
            {formatPrice(product.price.toNumber())}
          </p>
          <AddToCartButton
            compact
            productId={product.id}
            productName={product.name}
            soldOut={soldOut}
          />
        </div>
      </Card>
    </article>
  );
}
