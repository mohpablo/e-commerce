import { Prisma } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { LOW_STOCK_THRESHOLD } from "@/services/product/product.service";
import {
  FindAdminProductsParams,
  ProductImageInput,
  ProductImagePosition,
} from "@/types/product.type";

const sortOrders = {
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

const toTsQuery = (q: string) =>
  q
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => `${word}:*`)
    .join(" & ");

export const productRepository = {
  async findNewest(take: number) {
    return prisma.product.findMany({
      take,
      where: activeProduct,
      orderBy: { createdAt: "desc" },
      include: productCardInclude,
    });
  },

  async findPopular(take: number) {
    return prisma.product.findMany({
      take,
      where: { ...activeProduct, stock: { gt: 0 } },
      orderBy: { orderItems: { _count: "desc" } },
      include: productCardInclude,
    });
  },

  async findPaginated({
    page,
    pageSize,
    sort = "newest",
    q = "",
    category,
  }: {
    page: number;
    pageSize: number;
    sort?: string;
    q?: string;
    category?: string;
  }) {
    const trimmedQ = q.trim();
    const tsQuery = trimmedQ ? toTsQuery(trimmedQ) : "";

    const orderBy: Prisma.ProductOrderByWithRelationInput[] = tsQuery
      ? [
          {
            _relevance: {
              fields: [
                "name",
                "description",
              ] satisfies Prisma.ProductOrderByRelevanceFieldEnum[],
              search: tsQuery,
              sort: "desc",
            },
          },
          Object.hasOwn(sortOrders, sort)
            ? sortOrders[sort as keyof typeof sortOrders]
            : sortOrders.newest,
          { id: "asc" },
        ]
      : [
          Object.hasOwn(sortOrders, sort)
            ? sortOrders[sort as keyof typeof sortOrders]
            : sortOrders.newest,
          { id: "asc" },
        ];

    const where: Prisma.ProductWhereInput = {
      ...activeProduct,
      ...(tsQuery
        ? {
            OR: [
              { name: { search: tsQuery } },
              { description: { search: tsQuery } },
            ],
          }
        : {}),
      ...(category ? { category: { slug: category } } : {}),
    };

    const [items, total] = await prisma.$transaction([
      prisma.product.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy,
        include: productCardInclude,
      }),
      prisma.product.count({ where }),
    ]);

    return { items, total };
  },

  async findBySlug(slug: string) {
    return prisma.product.findUnique({
      where: { slug, ...activeProduct },
      include: productDetailInclude,
    });
  },

  async findStockById(id: string) {
    return prisma.product.findUnique({
      where: { id, ...activeProduct },
      select: { id: true, name: true, stock: true },
    });
  },

  async getLowStock(threshold: number, take = 5) {
    const where: Prisma.ProductWhereInput = {
      stock: {
        lte: threshold,
      },
      ...activeProduct,
    };

    const [items, count] = await prisma.$transaction([
      prisma.product.findMany({
        where,
        take,
        orderBy: [{ stock: "asc" }, { name: "asc" }],
        select: {
          id: true,
          name: true,
          stock: true,
        },
      }),

      prisma.product.count({
        where,
      }),
    ]);

    return {
      items,
      count,
    };
  },

  async findAdminPaginated({
    page,
    pageSize,
    q,
    categoryId,
    stock,
    status = "active",
    sort = "newest",
  }: FindAdminProductsParams) {
    const trimmedQ = q?.trim() ?? "";
    const tsQuery = trimmedQ ? toTsQuery(trimmedQ) : "";

    const where: Prisma.ProductWhereInput = {
      ...(status === "active"
        ? { archivedAt: null }
        : status === "archived"
          ? { archivedAt: { not: null } }
          : {}),

      ...(tsQuery
        ? {
            OR: [
              { name: { search: tsQuery } },
              { description: { search: tsQuery } },
            ],
          }
        : {}),

      ...(categoryId ? { categoryId } : {}),

      ...(stock === "in-stock"
        ? { stock: { gt: LOW_STOCK_THRESHOLD } }
        : stock === "low"
          ? {
              stock: {
                gt: 0,
                lte: LOW_STOCK_THRESHOLD,
              },
            }
          : stock === "out"
            ? { stock: 0 }
            : {}),
    };

    const sortOrders = {
      newest: { createdAt: "desc" },
      oldest: { createdAt: "asc" },
      "price-asc": { price: "asc" },
      "price-desc": { price: "desc" },
      "stock-asc": { stock: "asc" },
      "stock-desc": { stock: "desc" },
    } as const;

    const orderBy: Prisma.ProductOrderByWithRelationInput[] = tsQuery
      ? [
          {
            _relevance: {
              fields: [
                "name",
                "description",
              ] satisfies Prisma.ProductOrderByRelevanceFieldEnum[],
              search: tsQuery,
              sort: "desc",
            },
          },
          sortOrders[sort],
          { id: "asc" },
        ]
      : [sortOrders[sort], { id: "asc" }];

    const [items, total] = await prisma.$transaction([
      prisma.product.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy,
        include: productAdminInclude,
      }),

      prisma.product.count({
        where,
      }),
    ]);

    return {
      items,
      total,
    };
  },

  async findAdminById(id: string) {
    return prisma.product.findUnique({
      where: { id },
      include: productDetailInclude,
    });
  },

  async slugExists(slug: string, excludeId?: string) {
    const product = await prisma.product.findFirst({
      where: {
        slug,
        ...(excludeId
          ? {
              id: { not: excludeId },
            }
          : {}),
      },
      select: { id: true },
    });

    return Boolean(product);
  },

  async create(data: Prisma.ProductCreateInput) {
    return prisma.product.create({
      data,
    });
  },

  async update(id: string, data: Prisma.ProductUpdateInput) {
    return prisma.product.update({
      where: { id },
      data,
    });
  },

  async countOrderItems(productId: string) {
    return prisma.orderItem.count({
      where: { productId },
    });
  },

  async delete(id: string) {
    return prisma.product.delete({
      where: { id },
    });
  },

  async archive(id: string) {
    return prisma.product.update({
      where: { id },
      data: {
        archivedAt: new Date(),
      },
    });
  },

  async unarchive(id: string) {
    return prisma.product.update({
      where: { id },
      data: {
        archivedAt: null,
      },
    });
  },

  async addImages(productId: string, images: ProductImageInput[]) {
    return prisma.$transaction(async (tx) => {
      const aggregate = await tx.productImage.aggregate({
        where: { productId },
        _max: { position: true },
      });

      let position = (aggregate._max.position ?? -1) + 1;

      const createdImages = [];

      for (const image of images) {
        const created = await tx.productImage.create({
          data: {
            productId,
            key: image.key,
            alt: image.alt,
            position,
          },
        });

        createdImages.push(created);
        position++;
      }

      return createdImages;
    });
  },

  async removeImage(productId: string, imageId: string) {
    return prisma.productImage.deleteMany({
      where: {
        id: imageId,
        productId,
      },
    });
  },

  async reorderImages(productId: string, images: ProductImagePosition[]) {
    return prisma.$transaction(async (tx) => {
      const uniqueIds = new Set(images.map((image) => image.id));

      if (uniqueIds.size !== images.length) {
        throw new Error("Duplicate image IDs");
      }

      for (const image of images) {
        const result = await tx.productImage.updateMany({
          where: {
            id: image.id,
            productId,
          },
          data: {
            position: image.position,
          },
        });

        if (result.count !== 1) {
          throw new Error("Image not found for this product");
        }
      }

      return tx.productImage.findMany({
        where: { productId },
        orderBy: { position: "asc" },
      });
    });
  },

  async findImageById(productId: string, imageId: string) {
    return prisma.productImage.findFirst({
      where: {
        id: imageId,
        productId,
      },
      select: {
        id: true,
        key: true,
      },
    });
  },
};
