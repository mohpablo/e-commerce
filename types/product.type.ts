import { Prisma } from "@/lib/generated/prisma/client";
import {
  productAdminInclude,
  productCardInclude,
  productDetailInclude,
} from "@/repositories/product.repository";

type WithImageUrls<T extends { images: Array<{ key: string }> }> = Omit<
  T,
  "images"
> & {
  images: Array<T["images"][number] & { url: string }>;
};

export type ProductCardData = WithImageUrls<
  Prisma.ProductGetPayload<{
    include: typeof productCardInclude;
  }>
>;

export type ProductDetailData = WithImageUrls<
  Prisma.ProductGetPayload<{
    include: typeof productDetailInclude;
  }>
>;

export type ProductAdminData = Omit<
  WithImageUrls<
    Prisma.ProductGetPayload<{ include: typeof productAdminInclude }>
  >,
  "price"
> & { price: number };

export type LowStockProduct = {
  id: string;
  name: string;
  stock: number;
};

export type LowStockStats = {
  threshold: number;
  count: number;
  products: LowStockProduct[];
};

export type AdminProductStatus = "active" | "archived" | "all";

export type AdminProductStock = "in-stock" | "low" | "out";

export type AdminProductSort =
  | "newest"
  | "oldest"
  | "price-asc"
  | "price-desc"
  | "stock-asc"
  | "stock-desc";

export type FindAdminProductsParams = {
  page: number;
  pageSize: number;
  q?: string;
  categoryId?: string;
  stock?: AdminProductStock;
  status?: AdminProductStatus;
  sort?: AdminProductSort;
};

export type ProductImageInput = {
  key: string;
  alt?: string | null;
  position?: number;
};

export type ProductImagePosition = {
  id: string;
  position: number;
};

export type UpdateProductInput = {
  name: string;
  slug: string;
  description: string | null;
  price: number;
  stock: number;
  categoryId: string;
};

export type AdminProductEditData = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  stock: number;
  categoryId: string;
  images: {
    id: string;
    key: string;
    url: string;
    alt: string | null;
    position: number;
  }[];
};
