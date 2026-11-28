import { Prisma } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/prisma";

const sortOrders = {
  newest: { createdAt: "desc" },
  "price-asc": { price: "asc" },
  "price-desc": { price: "desc" },
  "name-asc": { name: "asc" },
} as const;

export const productCardInclude = {
  category: { select: { id: true, name: true, slug: true } },
  images: {
    orderBy: { position: "asc" as const },
    take: 2,
    select: { id: true, url: true, alt: true },
  },
} as const;

export const productDetailInclude = {
  category: { select: { id: true, name: true, slug: true } },
  images: {
    orderBy: { position: "asc" as const },
    select: { id: true, url: true, alt: true },
  },
} as const;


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
      orderBy: { createdAt: "desc" },
      include: productCardInclude,
    });
  },

  async findPopular(take: number) {
    return prisma.product.findMany({
      take,
      where: { stock: { gt: 0 } },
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
      where: { slug },
      include: productDetailInclude,
    });
  },

  async findStockById(id: string) {
    return prisma.product.findUnique({
      where: { id },
      select: { id: true, name: true, stock: true },
    });
  },
};
