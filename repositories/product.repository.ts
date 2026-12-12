import { Prisma } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { ReservationState } from "@/lib/generated/prisma/enums";
import {
  LOW_STOCK_LIMIT,
  LOW_STOCK_THRESHOLD,
  activeProduct,
  adminProductSortOrders,
  productAdminInclude,
  productCardInclude,
  productDetailInclude,
  productSortOrders,
} from "@/constants/product";
import { toTsQuery } from "@/helpers/search";

import {
  FindAdminProductsParams,
  ProductImageInput,
  ProductImagePosition,
} from "@/types/product.type";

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

    const selectedSort = Object.hasOwn(productSortOrders, sort)
      ? productSortOrders[sort as keyof typeof productSortOrders]
      : productSortOrders.newest;
    const orderBy: Prisma.ProductOrderByWithRelationInput[] = [
      ...(tsQuery
        ? [
            {
              _relevance: {
                fields: [
                  "name",
                  "description",
                ] satisfies Prisma.ProductOrderByRelevanceFieldEnum[],
                search: tsQuery,
                sort: "desc" as const,
              },
            },
          ]
        : []),
      selectedSort,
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

  findActiveIdBySlug(slug: string) {
    return prisma.product.findUnique({
      where: { slug, ...activeProduct },
      select: { id: true },
    });
  },

  async findBySlug(slug: string) {
    return prisma.product.findUnique({
      where: { slug, ...activeProduct },
      include: productDetailInclude,
    });
  },

  async getLowStock(threshold: number, take = LOW_STOCK_LIMIT) {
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
          adminProductSortOrders[sort],
          { id: "asc" },
        ]
      : [adminProductSortOrders[sort], { id: "asc" }];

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

  async update(id: string, stockVersion: number, data: Omit<Prisma.ProductUncheckedUpdateManyInput, "stock"> & { stock: number }) {
    return prisma.$transaction(async (tx) => {
      const [current] = await tx.$queryRaw<{ stock: number }[]>`
        SELECT "stock" FROM "Product" WHERE "id" = ${id} AND "stockVersion" = ${stockVersion}
        FOR UPDATE
      `;
      if (!current) return { count: 0, stockLimit: false };
      if (data.stock > current.stock) {
        // A stock increase must leave room to return every unit held on pending orders.
        const { _sum } = await tx.orderItem.aggregate({
          where: { productId: id, order: { reservationState: ReservationState.HELD } },
          _sum: { quantity: true },
        });
        if (data.stock + (_sum.quantity ?? 0) > 2_147_483_647) {
          return { count: 0, stockLimit: true };
        }
      }
      const result = await tx.product.updateMany({
        where: { id, stockVersion },
        data: { ...data, stockVersion: { increment: 1 } },
      });
      return { ...result, stockLimit: false };
    });
  },

  async setArchived(id: string, archived: boolean) {
    return prisma.product.updateMany({
      where: { id, archivedAt: archived ? null : { not: null } },
      data: { archivedAt: archived ? new Date() : null },
    });
  },

  async findArchiveStatus(id: string) {
    return prisma.product.findUnique({
      where: { id },
      select: { archivedAt: true },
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
