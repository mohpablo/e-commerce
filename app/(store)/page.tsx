import { Hero } from "@/components/store/hero/hero";
import { ProductSection } from "@/components/store/productSection";
import { PromoBanner } from "@/components/store/promoBanner";
import { ScrollShowcase } from "@/components/store/scrollShowcase";

import {
  getNewestProducts,
  getPopularProducts,
} from "@/services/product/product.service";

export default async function Home() {
  const [ newest, popular] = await Promise.all([
    getNewestProducts(),
    getPopularProducts(),
  ]);

  return (
    <>
      <Hero products={newest} />
      <ScrollShowcase
        items={popular.slice(0, 5).map((product) => ({
          id: product.id,
          slug: product.slug,
          name: product.name,
          price: product.price.toNumber(),
          image: product.images[0],
        }))}
      />
      <ProductSection
        title="New arrivals"
        description="The latest additions to the store."
        href="/products"
        products={newest}
      />
      <PromoBanner />
      <ProductSection
        title="Popular right now"
        description="What customers are ordering most."
        href="/products"
        cta="See all"
        products={popular}
        className="pb-20 pt-10"
      />
    </>
  );
}
