import { escapeLikeSearch } from "@/helpers/search";
import { prisma } from "@/lib/prisma";
import { activeProduct } from "@/constants/product";
import type { Prisma } from "@/lib/generated/prisma/client";
import type { AdminTableRepositoryQuery } from "@/types/adminTable.type";

export const categoryRepository = {
  async getCategories() {
    return prisma.category.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, slug: true },
    });
  },

  async findAdminPage({ page, pageSize, q, sort }: AdminTableRepositoryQuery) {
    const search = escapeLikeSearch(q);
    const where: Prisma.CategoryWhereInput = q
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { slug: { contains: search, mode: "insensitive" } },
            { description: { contains: search, mode: "insensitive" } },
          ],
        }
      : {};
    const sorts = {
      "name-asc": { name: "asc" },
      "name-desc": { name: "desc" },
      newest: { createdAt: "desc" },
      oldest: { createdAt: "asc" },
    } satisfies Record<string, Prisma.CategoryOrderByWithRelationInput>;
    const order = Object.hasOwn(sorts, sort)
      ? sorts[sort as keyof typeof sorts]
      : sorts["name-asc"];
    const [items, total] = await prisma.$transaction([
      prisma.category.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: [order, { id: "asc" }],
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          createdAt: true,
          _count: { select: { products: { where: activeProduct } } },
        },
      }),
      prisma.category.count({ where }),
    ]);
    return { items, total };
  },

  async findCategoriesWithCount() {
    return prisma.category.findMany({
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        slug: true,
        _count: { select: { products: { where: activeProduct } } },
      },
    });
  },
};
