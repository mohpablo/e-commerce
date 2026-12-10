import { productRepository } from "@/repositories/product.repository";
import { FindAdminProductsParams, LowStockStats } from "@/types/product.type";

export async function getNewestProducts(take = 4) {
  return productRepository.findNewest(take);
}

export async function getPopularProducts(take = 4) {
  return productRepository.findPopular(take);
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
    items,
    total,
    totalPages: Math.max(1, Math.ceil(total / productsPerPage)),
  };
}

export async function getProductBySlug(slug: string) {
  return productRepository.findBySlug(slug);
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
    items,
    total,
    page,
    pageSize: productsPerPage,
    totalPages: Math.max(1, Math.ceil(total / productsPerPage)),
  };
}
