import type { Prisma } from "@/lib/generated/prisma/client";

export const LOW_STOCK_THRESHOLD = 5;
export const LOW_STOCK_LIMIT = 5;
export const FEATURED_PRODUCTS_LIMIT = 4;
export const PRODUCTS_PER_PAGE = 12;
export const ADMIN_PRODUCTS_PER_PAGE = 10;
export const MAX_PRODUCT_IMAGES = 10;

export const ALLOWED_PRODUCT_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
] as const;
export const IMAGE_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

export const productSortOrders = {
  newest: { createdAt: "desc" },
  "price-asc": { price: "asc" },
  "price-desc": { price: "desc" },
  "name-asc": { name: "asc" },
} as const;

export const activeProduct = {
  archivedAt: null,
} satisfies Prisma.ProductWhereInput;

export const productCardInclude = {
  category: { select: { id: true, name: true, slug: true } },
  images: {
    orderBy: { position: "asc" as const },
    take: 2,
    select: { id: true, key: true, alt: true },
  },
} as const;

export const productDetailInclude = {
  category: { select: { id: true, name: true, slug: true } },
  images: {
    orderBy: { position: "asc" as const },
    select: { id: true, key: true, alt: true, position: true },
  },
} as const;

export const productAdminInclude = {
  category: {
    select: {
      id: true,
      name: true,
      slug: true,
    },
  },
  images: {
    orderBy: {
      position: "asc",
    },
    take: 1,
    select: {
      id: true,
      key: true,
      alt: true,
      position: true,
    },
  },
} satisfies Prisma.ProductInclude;

export const adminProductSortOrders = {
  newest: { createdAt: "desc" },
  oldest: { createdAt: "asc" },
  "price-asc": { price: "asc" },
  "price-desc": { price: "desc" },
  "stock-asc": { stock: "asc" },
  "stock-desc": { stock: "desc" },
} as const;
