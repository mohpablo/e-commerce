import { randomUUID } from "node:crypto";
import { Prisma } from "@/lib/generated/prisma/client";
import { z } from "zod";

import { productRepository } from "@/repositories/product.repository";
import { deleteObject, getObjectUrl, getUploadUrl } from "@/lib/storage";

import {
  FindAdminProductsParams,
  LowStockStats,
  ProductImageInput,
  ProductImagePosition,
} from "@/types/product.type";

import type { ServiceResult } from "@/types/ServiceResult";

import {
  updateProductSchema,
  uploadProductImageSchema,
  addProductImagesSchema,
  removeProductImageSchema,
  reorderProductImagesSchema,
  createProductSchema,
} from "./product.validation";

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

function getValidationErrors(error: z.ZodError): Record<string, string[]> {
  const flattened = z.flattenError(error);

  const errors = Object.fromEntries(
    Object.entries(flattened.fieldErrors).filter(
      ([, messages]) => Array.isArray(messages) && messages.length > 0,
    ),
  ) as Record<string, string[]>;

  if (flattened.formErrors.length) {
    errors._form = flattened.formErrors;
  }

  return errors;
}

async function serializeProductImages<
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

async function serializeAdminProduct<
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

export async function getNewestProducts(take = 4) {
  const products = await productRepository.findNewest(take);

  return Promise.all(products.map(serializeProductImages));
}

export async function getPopularProducts(take = 4) {
  const products = await productRepository.findPopular(take);

  return Promise.all(products.map(serializeProductImages));
}

export async function getProductsPage({
  page,
  category,
  q,
  sort,
}: {
  page: number;
  sort?: string;
  q?: string;
  category?: string;
}) {
  const productsPerPage = 12;

  const { items, total } = await productRepository.findPaginated({
    page,
    pageSize: productsPerPage,
    sort,
    q,
    category,
  });

  return {
    items: await Promise.all(items.map(serializeProductImages)),
    total,
    totalPages: Math.max(1, Math.ceil(total / productsPerPage)),
  };
}

export async function getProductBySlug(slug: string) {
  const product = await productRepository.findBySlug(slug);

  if (!product) {
    return null;
  }

  return serializeProductImages(product);
}

export const LOW_STOCK_THRESHOLD = 5;
export const LOW_STOCK_LIMIT = 5;

export async function getLowStockStats(): Promise<LowStockStats> {
  const { items, count } = await productRepository.getLowStock(
    LOW_STOCK_THRESHOLD,
    LOW_STOCK_LIMIT,
  );

  return {
    threshold: LOW_STOCK_THRESHOLD,
    count,
    products: items,
  };
}

export async function getAdminProducts({
  page,
  q,
  categoryId,
  stock,
  status,
  sort,
}: Omit<FindAdminProductsParams, "pageSize">) {
  const productsPerPage = 10;

  const { items, total } = await productRepository.findAdminPaginated({
    page,
    pageSize: productsPerPage,
    q,
    categoryId,
    stock,
    status,
    sort,
  });

  return {
    items: await Promise.all(items.map(serializeAdminProduct)),
    total,
    page,
    pageSize: productsPerPage,
    totalPages: Math.max(1, Math.ceil(total / productsPerPage)),
  };
}

export async function getAdminProductById(id: string) {
  const product = await productRepository.findAdminById(id);

  if (!product) {
    return null;
  }

  return serializeAdminProduct(product);
}

export async function updateProduct(
  id: string,
  input: unknown,
): Promise<
  ServiceResult<NonNullable<Awaited<ReturnType<typeof getAdminProductById>>>>
> {
  const validation = updateProductSchema.safeParse({
    ...(typeof input === "object" && input !== null ? input : {}),
    productId: id,
  });

  if (!validation.success) {
    return {
      success: false,
      errors: getValidationErrors(validation.error),
    };
  }

  const { productId, ...data } = validation.data;

  const existingProduct = await productRepository.findAdminById(productId);

  if (!existingProduct) {
    return {
      success: false,
      errors: {
        productId: ["Product not found."],
      },
    };
  }

  const name = data.name.trim();
  const slug = data.slug.trim().toLowerCase();

  const slugExists = await productRepository.slugExists(slug, productId);

  if (slugExists) {
    return {
      success: false,
      errors: {
        slug: ["A product with this slug already exists."],
      },
    };
  }

  await productRepository.update(productId, {
    name,
    slug,
    description: data.description?.trim() || null,
    price: new Prisma.Decimal(data.price),
    stock: data.stock,
    category: {
      connect: {
        id: data.categoryId,
      },
    },
  });

  const updatedProduct = await productRepository.findAdminById(productId);

  if (!updatedProduct) {
    return {
      success: false,
      errors: {
        _form: ["Failed to retrieve the updated product."],
      },
    };
  }

  return {
    success: true,
    data: await serializeAdminProduct(updatedProduct),
  };
}

const allowedImageTypes: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

export async function createProductImageUploadUrl(
  productId: string,
  contentType: string,
): Promise<ServiceResult<{ key: string; url: string }>> {
  const validation = uploadProductImageSchema.safeParse({
    productId,
    contentType,
  });

  if (!validation.success) {
    return {
      success: false,
      errors: getValidationErrors(validation.error),
    };
  }

  const product = await productRepository.findAdminById(
    validation.data.productId,
  );

  if (!product) {
    return {
      success: false,
      errors: {
        productId: ["Product not found."],
      },
    };
  }

  const extension = allowedImageTypes[validation.data.contentType];

  if (!extension) {
    return {
      success: false,
      errors: {
        contentType: ["Unsupported image format."],
      },
    };
  }

  const key = `products/${productId}/${randomUUID()}.${extension}`;

  const url = await getUploadUrl(key, validation.data.contentType);

  return {
    success: true,
    data: { key, url },
  };
}

export async function addProductImages(
  productId: string,
  images: ProductImageInput[],
): Promise<ServiceResult> {
  const validation = addProductImagesSchema.safeParse({
    productId,
    images,
  });

  if (!validation.success) {
    return {
      success: false,
      errors: getValidationErrors(validation.error),
    };
  }

  const product = await productRepository.findAdminById(
    validation.data.productId,
  );

  if (!product) {
    return {
      success: false,
      errors: {
        productId: ["Product not found."],
      },
    };
  }

  if (product.images.length + validation.data.images.length > 10) {
    return {
      success: false,
      errors: {
        images: ["A product can have a maximum of 10 images."],
      },
    };
  }

  for (const image of validation.data.images) {
    if (!image.key.startsWith(`products/${productId}/`)) {
      return {
        success: false,
        errors: {
          images: ["One or more image keys are invalid."],
        },
      };
    }
  }

  await productRepository.addImages(
    productId,
    validation.data.images.map((image) => ({
      key: image.key,
      alt: image.alt?.trim() || null,
    })),
  );

  return {
    success: true,
  };
}

export async function removeProductImage(
  productId: string,
  imageId: string,
): Promise<ServiceResult> {
  const validation = removeProductImageSchema.safeParse({
    productId,
    imageId,
  });

  if (!validation.success) {
    return {
      success: false,
      errors: getValidationErrors(validation.error),
    };
  }

  const image = await productRepository.findImageById(
    validation.data.productId,
    validation.data.imageId,
  );

  if (!image) {
    return {
      success: false,
      errors: {
        imageId: ["Product image not found."],
      },
    };
  }

  const result = await productRepository.removeImage(
    validation.data.productId,
    validation.data.imageId,
  );

  if (result.count !== 1) {
    return {
      success: false,
      errors: {
        imageId: ["Failed to remove product image."],
      },
    };
  }

  try {
    await deleteObject(image.key);
  } catch (error) {
    console.error("Failed to delete product image from storage:", error);
  }

  return {
    success: true,
  };
}

export async function reorderProductImages(
  productId: string,
  images: ProductImagePosition[],
): Promise<ServiceResult> {
  const validation = reorderProductImagesSchema.safeParse({
    productId,
    images,
  });

  if (!validation.success) {
    return {
      success: false,
      errors: getValidationErrors(validation.error),
    };
  }

  const product = await productRepository.findAdminById(
    validation.data.productId,
  );

  if (!product) {
    return {
      success: false,
      errors: {
        productId: ["Product not found."],
      },
    };
  }

  const submittedImages = validation.data.images;

  const existingImageIds = new Set(product.images.map((image) => image.id));

  const submittedImageIds = new Set(submittedImages.map((image) => image.id));

  if (
    submittedImageIds.size !== existingImageIds.size ||
    [...submittedImageIds].some((id) => !existingImageIds.has(id))
  ) {
    return {
      success: false,
      errors: {
        images: ["The submitted images do not match this product's images."],
      },
    };
  }

  const sortedImages = [...submittedImages].sort(
    (a, b) => a.position - b.position,
  );

  if (sortedImages.some((image, index) => image.position !== index)) {
    return {
      success: false,
      errors: {
        images: ["Image positions must be consecutive, starting from zero."],
      },
    };
  }

  await productRepository.reorderImages(
    validation.data.productId,
    submittedImages,
  );

  return {
    success: true,
  };
}

export async function createProduct(
  input: unknown,
): Promise<ServiceResult<{ id: string }>> {
  const validation = createProductSchema.safeParse(input);

  if (!validation.success) {
    return {
      success: false,
      errors: getValidationErrors(validation.error),
    };
  }

  const { name, slug, description, price, stock, categoryId } = validation.data;

  const slugExists = await productRepository.slugExists(slug);

  if (slugExists) {
    return {
      success: false,
      errors: {
        slug: ["A product with this slug already exists."],
      },
    };
  }

  const product = await productRepository.create({
    name,
    slug,
    description,
    price: new Prisma.Decimal(price),
    stock,
    category: {
      connect: { id: categoryId },
    },
  });

  return {
    success: true,
    data: {
      id: product.id,
    },
  };
}
