import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

import { getCategories } from "@/services/category/category.service";
import { CreateProductForm } from "@/components/admin/products/CreateProductForm";

export default async function NewProductPage() {
  const categories = await getCategories();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          href="/admin/products"
          aria-label="Back to products"
          className={buttonVariants({
            variant: "outline",
            size: "icon",
          })}
        >
          <ArrowLeft />
        </Link>

        <div className="min-w-0">
          <p className="font-mono text-[0.6875rem] font-medium uppercase tracking-widest text-muted-foreground mb-1">
            Inventory
          </p>
          <h1 className="text-4xl font-semibold tracking-tighter text-balance [overflow-wrap:anywhere] sm:text-5xl lg:text-6xl">
            Create Product
          </h1>

          <p className="text-sm text-muted-foreground">Add a new product to your store.</p>
        </div>
      </div>

      <CreateProductForm categories={categories} />
    </div>
  );
}
