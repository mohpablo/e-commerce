import type { Prisma } from "@/lib/generated/prisma/client";
import { getObjectUrl } from "@/lib/storage";

type ProductWithImageUrls<T extends { images: Array<{ key: string }> }> = Omit<
  T,
  "images"
> & {
  images: Array<
    T["images"][number] & {
      url: string;
    }
  >;
};

export async function serializeProductImages<
  T extends { images: Array<{ key: string }> },
>(product: T): Promise<ProductWithImageUrls<T>> {
  const images = await Promise.all(
    product.images.map(async (image) => ({
      ...image,
      url: await getObjectUrl(image.key),
    })),
  );

  return {
    ...product,
    images,
  } as ProductWithImageUrls<T>;
}

export async function serializeAdminProduct<
  T extends {
    price: Prisma.Decimal;
    images: Array<{ key: string }>;
  },
>(
  product: T,
): Promise<
  Omit<ProductWithImageUrls<T>, "price"> & {
    price: number;
  }
> {
  const serialized = await serializeProductImages(product);

  return {
    ...serialized,
    price: product.price.toNumber(),
  };
}
