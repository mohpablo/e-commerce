import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import type { ProductCardData } from "@/types/product.type";
import { ProductAddToCartButton } from "./productCardAddButton";
import { ProductCardVisual } from "./productCardVisual";
import { formatPrice } from "@/lib/format";

export function ProductCard({ product }: { product: ProductCardData }) {
  const [primary, secondary] = product.images;
  const soldOut = product.stock === 0;
  const lowStock = product.stock > 0 && product.stock <= 5;
  const href = `/products/${product.slug}`;

  return (
    <article className="flex min-w-0 flex-col">
      <Link href={href} aria-label={`View ${product.name}`} className="studio-card-frame">
        {primary ? (
          <ProductCardVisual primary={primary} secondary={secondary} productName={product.name} soldOut={soldOut} />
        ) : (
          <div className="grid size-full place-items-center text-sm">No image</div>
        )}
        {(soldOut || lowStock) && (
          <span className="studio-mono absolute top-2 left-2 bg-(--studio-paper) px-2 py-1 text-(--studio-ink)">
            {soldOut ? "Sold out" : `Only ${product.stock} left`}
          </span>
        )}
        <span className="studio-card-index" aria-hidden="true"><ArrowUpRight size={16} /></span>
      </Link>
      <div className="studio-card-info">
        <Link className="studio-mono" href={`/categories/${product.category.slug}`}>{product.category.name}</Link>
        <Link href={href}><h3>{product.name}</h3></Link>
        <p className="text-sm font-medium tabular-nums">{formatPrice(product.price.toNumber())}</p>
        <ProductAddToCartButton productId={product.id} productName={product.name} soldOut={soldOut} />
      </div>
    </article>
  );
}
