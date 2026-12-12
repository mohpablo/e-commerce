import { randomUUID } from "node:crypto";
import { Prisma } from "@/lib/generated/prisma/client";

import { orderRepository } from "@/repositories/order.repository";
import { productRepository } from "@/repositories/product.repository";
import { deleteObject, getUploadUrl } from "@/lib/storage";
import {
  ADMIN_PRODUCTS_PER_PAGE,
  FEATURED_PRODUCTS_LIMIT,
  IMAGE_EXTENSIONS,
  LOW_STOCK_LIMIT,
  LOW_STOCK_THRESHOLD,
  MAX_PRODUCT_IMAGES,
  PRODUCTS_PER_PAGE,
} from "@/constants/product";
import { serializeAdminProduct, serializeProductImages } from "@/helpers/product";
import { getValidationErrors } from "@/helpers/validation";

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
  productArchiveSchema,
} from "./product.validation";

export async function getNewestProducts(take = FEATURED_PRODUCTS_LIMIT) {
  let products = await productRepository.findNewest(take);
  if ((await orderRepository.releaseExpiredReservations(products.map(({ id }) => id))).examined) {
    products = await productRepository.findNewest(take);
  }
  return Promise.all(products.map(serializeProductImages));
}

export async function getPopularProducts(take = FEATURED_PRODUCTS_LIMIT) {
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
  const productsPerPage = PRODUCTS_PER_PAGE;

  const query = { page, pageSize: productsPerPage, sort, q, category };
  let { items, total } = await productRepository.findPaginated(query);
  if ((await orderRepository.releaseExpiredReservations(items.map(({ id }) => id))).examined) {
    ({ items, total } = await productRepository.findPaginated(query));
  }

  return {
    items: await Promise.all(items.map(serializeProductImages)),
    total,
    totalPages: Math.max(1, Math.ceil(total / productsPerPage)),
  };
}

export async function getProductBySlug(slug: string) {
  const match = await productRepository.findActiveIdBySlug(slug);
  if (!match) return null;
  await orderRepository.releaseExpiredReservations([match.id]);
  const product = await productRepository.findBySlug(slug);

  if (!product) {
    return null;
  }

  return serializeProductImages(product);
}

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
  const productsPerPage = ADMIN_PRODUCTS_PER_PAGE;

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

export async function setProductArchived(
  input: unknown,
): Promise<ServiceResult<{ productId: string }>> {
  const validation = productArchiveSchema.safeParse(input);
  if (!validation.success) {
    return { success: false, errors: getValidationErrors(validation.error) };
  }

  const { productId, archived } = validation.data;
  const result = await productRepository.setArchived(productId, archived);
  if (result.count === 0) {
    const product = await productRepository.findArchiveStatus(productId);
    if (!product) {
      return { success: false, errors: { productId: ["Product not found."] } };
    }
    return {
      success: false,
      errors: {
        _form: [
          (product.archivedAt !== null) === archived
            ? `This product is already ${archived ? "archived" : "active"}. Refresh the table to see its current status.`
            : "The product status changed. Refresh the table and try again.",
        ],
      },
    };
  }

  return { success: true, data: { productId } };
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

  const updated = await productRepository.update(productId, data.stockVersion, {
    name,
    slug,
    description: data.description?.trim() || null,
    price: new Prisma.Decimal(data.price),
    stock: data.stock,
    categoryId: data.categoryId,
  });
  if (updated.stockLimit) {
    return { success: false, errors: { stock: ["Leave room in stock for units held by pending orders."] } };
  }
  if (!updated.count) {
    return {
      success: false,
      errors: { _form: ["The product or its stock changed. Reload the page and review the current stock."] },
    };
  }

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

  const extension = IMAGE_EXTENSIONS[validation.data.contentType];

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

  if (product.images.length + validation.data.images.length > MAX_PRODUCT_IMAGES) {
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
