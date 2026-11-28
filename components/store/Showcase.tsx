
import { ProductCardData } from "@/types/product.type";
import RoundCarousel, {
  type RoundCarouselItem,
} from "@/components/originkit/ui/roundcarousel";
import { SectionHeading } from "./sectionHeading";
import { formatPrice } from "@/lib/format";

type Props = {
  products: ProductCardData[];
};

export default function Showcase({ products }: Props) {
  if (products.length === 0) return null;

  const images: RoundCarouselItem[] = products.map((product) => ({
    src: product.images[0]?.url ?? "",
    title: product.name,
    price: formatPrice(product.price.toNumber()),
    href: `/products/${product.slug}`,
  }));

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <SectionHeading
        title="Fresh picks"
        description="Explore our newest products."
        href="/products"
        cta="See all"
      />
      <div className="mt-10 h-120  rounded-3xl">
        <RoundCarousel
          images={images}
          imageWidth={240}
          imageHeight={300}
          background="transparent"
          speed={4}
        />
      </div>
    </section>
  );
}
