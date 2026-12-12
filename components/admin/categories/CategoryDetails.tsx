import Link from "next/link";
import { DeleteCategory } from "./DeleteCategory";
import { buttonVariants } from "@/components/ui/button";
import { formatDate } from "@/lib/format";
import type { getAdminCategoryById } from "@/services/category/category.service";

type Category = NonNullable<Awaited<ReturnType<typeof getAdminCategoryById>>>;
export function CategoryDetails({ category }: { category: Category }) {
  return (
    <header className="space-y-4 border-b pb-5">
      <Link href="/admin/categories" className="text-sm underline">Back to categories</Link>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-4xl font-semibold tracking-tighter">{category.name}</h1><p className="text-sm text-muted-foreground">{category.slug}</p></div>
        <div className="flex flex-wrap gap-2"><Link href={`/admin/categories/${encodeURIComponent(category.id)}/edit`} className={buttonVariants({ variant: "outline" })}>Edit category</Link><DeleteCategory id={category.id} name={category.name} /></div>
      </div>
      {category.description && <p className="text-sm">{category.description}</p>}
      <p className="text-sm text-muted-foreground">{category._count.products} total products · Created {formatDate(category.createdAt)} · Updated {formatDate(category.updatedAt)}</p>
    </header>
  );
}
