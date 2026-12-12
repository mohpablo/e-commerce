import { escapeLikeSearch } from "@/helpers/search";
import { prisma } from "@/lib/prisma";
import { activeProduct } from "@/constants/product";
import type { Prisma } from "@/lib/generated/prisma/client";
import type { AdminCategoriesRepositoryQuery } from "@/types/category.type";

export const categoryRepository = {
  findById(id: string) {
    return prisma.category.findUnique({
      where: { id },
      select: { id: true, name: true, slug: true, description: true, createdAt: true, updatedAt: true, _count: { select: { products: true } } },
    });
  },

  async saveUnique(id: string | null, data: { name: string; slug: string; description: string | null }) {
    return prisma.$transaction(async (tx) => {
      // Serializes category writes so concurrent submissions cannot duplicate a name.
      await tx.$executeRaw`LOCK TABLE "Category" IN SHARE ROW EXCLUSIVE MODE`;
      const existing = await tx.category.findFirst({
        where: { name: { equals: data.name, mode: "insensitive" }, ...(id ? { id: { not: id } } : {}) },
        select: { id: true },
      });
      if (existing) return false;
      if (id) await tx.category.update({ where: { id }, data });
      else await tx.category.create({ data });
      return true;
    });
  },

  deleteIfEmpty(id: string) {
    return prisma.category.deleteMany({ where: { id, products: { none: {} } } });
  },

  async getCategories() {
    return prisma.category.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, slug: true },
    });
  },

  async findAdminPage({ page, pageSize, q, sort }: AdminCategoriesRepositoryQuery) {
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
