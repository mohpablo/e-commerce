import type {
  AddProductImagesInput,
  ReorderProductImagesInput,
  UpdateProductInput as ValidatedUpdateProductInput,
} from "@/services/product/product.validation";
import type { getAdminProductById } from "@/services/product/product.service";
import { Prisma } from "@/lib/generated/prisma/client";
import {
  productAdminInclude,
  productCardInclude,
  productDetailInclude,
} from "@/constants/product";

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

export type ProductImageInput = AddProductImagesInput["images"][number] & {
  position?: number;
};

export type ProductImagePosition = ReorderProductImagesInput["images"][number];

export type UpdateProductInput = Omit<ValidatedUpdateProductInput, "productId">;

type AdminProduct = NonNullable<Awaited<ReturnType<typeof getAdminProductById>>>;

export type AdminProductEditData = Pick<
  AdminProduct,
  "id" | "name" | "slug" | "description" | "price" | "stock" | "categoryId"
> & {
  images: Pick<AdminProduct["images"][number], "id" | "key" | "url" | "alt" | "position">[];
};
