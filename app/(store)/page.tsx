import { StudioHome } from "@/components/store/studio-home";
import { getCategories } from "@/services/category/category.service";
import { getNewestProducts, getPopularProducts, getProductBySlug } from "@/services/product/product.service";

export default async function Home() {
  const [newest, popular, headphones, speaker, categories] = await Promise.all([
    getNewestProducts(),
    getPopularProducts(),
    getProductBySlug("studio-wireless-headphones"),
    getProductBySlug("portable-bluetooth-speaker"),
    getCategories(),
  ]);

  return <StudioHome {...{ newest, popular, headphones, speaker, categories }} />;
}
