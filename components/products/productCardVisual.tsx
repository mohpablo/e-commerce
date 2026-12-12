import Image from "next/image";

type ProductImage = { url: string; alt: string | null };

export function ProductCardVisual({ primary, secondary, productName, soldOut }: {
  primary: ProductImage;
  secondary?: ProductImage;
  productName: string;
  soldOut: boolean;
}) {
  const sizes = "(max-width: 700px) 50vw, (max-width: 1023px) 33vw, 25vw";

  return (
    <div className="studio-card-photos">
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
          className={`studio-card-secondary ${soldOut ? "grayscale" : ""}`}
        />
      )}
    </div>
  );
}
