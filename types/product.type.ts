import { Prisma } from "@/lib/generated/prisma/client";
import {
  productAdminInclude,
  productCardInclude,
  productDetailInclude,
} from "@/repositories/product.repository";

export type ProductCardData = Prisma.ProductGetPayload<{
  include: typeof productCardInclude;
}>;

export type ProductDetailData = Prisma.ProductGetPayload<{
  include: typeof productDetailInclude;
}>;

export type ProductAdminData = Prisma.ProductGetPayload<{
  include: typeof productAdminInclude;
}>;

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
  url: string;
  alt?: string | null;
  position?: number;
};

export type ProductImagePosition = {
  id: string;
  position: number;
};
