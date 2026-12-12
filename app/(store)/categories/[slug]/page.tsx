import { Catalog } from "@/components/products/catalog";
import { getCategories } from "@/services/category/category.service";

export default async function CategoryPage({ params, searchParams }: PageProps<"/categories/[slug]">) {
  const [{ slug }, { page: pageParam, q = "" }, categories] = await Promise.all([params, searchParams, getCategories()]);
  const page = Math.max(1, Number.parseInt(typeof pageParam === "string" ? pageParam : "1", 10) || 1);
  const category = categories.find((item) => item.slug === slug);
  const title = category?.name ?? slug.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");

  return (
    <Catalog
      categories={categories}
      category={slug}
      title={title}
      description={`Explore the ${title.toLowerCase()} collection.`}
      page={page}
      query={typeof q === "string" ? q : ""}
    />
  );
}
