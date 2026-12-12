import { cn } from "@/lib/utils";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";

import { getProductBySlug } from "@/services/product/product.service";
import { CoverflowGallery } from "@/components/originkit/ui/coverflow-gallery";
import { AddToCartButton } from "@/components/cart/addToCartButton";
import { formatPrice } from "@/lib/format";

function getStockStatus(stock: number) {
  if (stock <= 0) return { label: "Out of stock", tone: "text-destructive" };
  if (stock <= 5) return { label: `Only ${stock} left in stock`, tone: "text-foreground" };
  return { label: "In stock", tone: "text-success" };
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) notFound();

  const soldOut = product.stock <= 0;
  const stockStatus = getStockStatus(product.stock);

  return (
    <div className="pt-6 pb-16">
      <div className="mx-auto w-[92%] max-w-[1370px]">
        <nav
          aria-label="Breadcrumb"
          className="mb-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm"
        >
          <Link href="/products" className="hover:underline">
            The collection
          </Link>
          <ChevronRight className="size-4" aria-hidden="true" />
          <Link href={`/categories/${product.category.slug}`} className="hover:underline">
            {product.category.name}
          </Link>
        </nav>

        <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-[5vw]">
          <CoverflowGallery
            key={product.id}
            images={product.images}
            productName={product.name}
            soldOut={soldOut}
          />
          <div className="border-t pt-5 flex min-w-0 flex-col gap-5 lg:sticky lg:top-24">
            <div>
              <p className="font-mono text-[0.6875rem] font-medium uppercase tracking-widest text-muted-foreground mb-3">
                The collection / {product.category.name}
              </p>
              <h1 className="text-4xl font-semibold tracking-tighter text-balance [overflow-wrap:anywhere] sm:text-5xl lg:text-6xl">
                {product.name}
              </h1>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
              <p className="text-2xl font-semibold tabular-nums">
                {formatPrice(product.price.toNumber())}
              </p>
              <p className={cn("text-sm font-medium", stockStatus.tone)}>{stockStatus.label}</p>
            </div>
            <AddToCartButton productId={product.id} productName={product.name} soldOut={soldOut} />
            {product.description && (
              <div className="space-y-2">
                <h2 className="font-mono text-[0.6875rem] font-medium uppercase tracking-widest text-muted-foreground">
                  About this piece
                </h2>
                <p className="whitespace-pre-line leading-relaxed text-muted-foreground">
                  {product.description}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
