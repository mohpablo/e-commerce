import { cn } from "@/lib/utils";
import Image from "next/image";

type ProductImage = { url: string; alt: string | null };

export function ProductCardVisual({
  primary,
  secondary,
  productName,
  soldOut,
}: {
  primary: ProductImage;
  secondary?: ProductImage;
  productName: string;
  soldOut: boolean;
}) {
  const sizes = "(max-width: 767px) 50vw, (max-width: 1023px) 33vw, 25vw";

  return (
    <div className="absolute inset-0 [&_img]:object-cover motion-safe:[&_img]:transition-all motion-safe:[&_img]:duration-500 motion-safe:group-hover:[&_img]:scale-105 motion-safe:group-focus-visible:[&_img]:scale-105">
      <Image
        src={primary.url}
        alt={primary.alt ?? productName}
        fill
        sizes={sizes}
        className={soldOut ? "grayscale" : undefined}
      />
      {secondary && secondary.url !== primary.url && (
        <Image
          src={secondary.url}
          alt=""
          fill
          sizes={sizes}
          className={cn(
            "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100",
            soldOut && "grayscale",
          )}
        />
      )}
    </div>
  );
}
