import { Suspense } from "react";
import { HomeSkeleton } from "@/components/loading/page-skeletons";
import { StudioHome } from "@/components/store/studio-home";
import { getCategories } from "@/services/category/category.service";
import {
  getNewestProducts,
  getPopularProducts,
  getProductBySlug,
} from "@/services/product/product.service";

export default function Home() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeContent />
    </Suspense>
  );
}

async function HomeContent() {
  const [newest, popular, headphones, speaker, categories] = await Promise.all([
    getNewestProducts(),
    getPopularProducts(),
    getProductBySlug("studio-wireless-headphones"),
    getProductBySlug("portable-bluetooth-speaker"),
    getCategories(),
  ]);

  return (
    <StudioHome {...{ newest, popular, headphones, speaker, categories }} />
  );
}
