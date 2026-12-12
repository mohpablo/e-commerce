import { Catalog } from "@/components/products/catalog";
import { getCategories } from "@/services/category/category.service";

export default async function ProductsPage({ searchParams }: PageProps<"/products">) {
  const [{ page: pageParam, sort = "newest", q = "" }, categories] = await Promise.all([searchParams, getCategories()]);
  const page = Math.max(1, Number.parseInt(typeof pageParam === "string" ? pageParam : "1", 10) || 1);

  return (
    <Catalog
      categories={categories}
      title="The collection."
      description="Tech, style and considered essentials for your everyday."
      page={page}
      sort={typeof sort === "string" ? sort : "newest"}
      query={typeof q === "string" ? q : ""}
    />
  );
}
