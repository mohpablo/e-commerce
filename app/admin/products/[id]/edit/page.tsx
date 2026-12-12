import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { EditProductForm } from "@/components/admin/products/EditProductForm";

import { getAdminProductById } from "@/services/product/product.service";
import { getCategories } from "@/services/category/category.service";

type EditProductPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditProductPage({ params }: EditProductPageProps) {
  const { id } = await params;

  const [product, categories] = await Promise.all([getAdminProductById(id), getCategories()]);

  if (!product) {
    notFound();
  }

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
            Edit Product
          </h1>

          <p className="text-sm text-muted-foreground">
            Update {product.name} and manage its images.
          </p>
        </div>
      </div>

      {/* Form */}
      <EditProductForm product={product} categories={categories} />
    </div>
  );
}
