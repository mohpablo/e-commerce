import { escapeLikeSearch } from "@/helpers/search";
import { UserRole } from "@/lib/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/lib/generated/prisma/client";
import type { AdminCustomersRepositoryQuery } from "@/types/user.types";

export const userRepository = {
  findAdminCustomerById(id: string) {
    return prisma.user.findFirst({ where: { id, role: UserRole.USER }, select: { id: true, name: true, email: true, emailVerified: true, createdAt: true, updatedAt: true, _count: { select: { orders: true } } } });
  },

  async findAdminPage({
    page,
    pageSize,
    q,
    status,
    sort,
  }: AdminCustomersRepositoryQuery) {
    const search = escapeLikeSearch(q);
    const where: Prisma.UserWhereInput = {
      role: UserRole.USER,
      ...(status === "verified"
        ? { emailVerified: true }
        : status === "unverified"
          ? { emailVerified: false }
          : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { email: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    };
    const sorts = {
      newest: { createdAt: "desc" },
      oldest: { createdAt: "asc" },
      "name-asc": { name: "asc" },
    } satisfies Record<string, Prisma.UserOrderByWithRelationInput>;
    const order = Object.hasOwn(sorts, sort)
      ? sorts[sort as keyof typeof sorts]
      : sorts.newest;
    const [items, total] = await prisma.$transaction([
      prisma.user.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: [order, { id: "asc" }],
        select: {
          id: true,
          name: true,
          email: true,
          emailVerified: true,
          createdAt: true,
          _count: { select: { orders: true } },
        },
      }),
      prisma.user.count({ where }),
    ]);
    return { items, total };
  },

  async countNewCustomers(startDate: Date, endDate: Date) {
    return prisma.user.count({
      where: {
        role: UserRole.USER,
        createdAt: {
          gte: startDate,
          lt: endDate,
        },
      },
    });
  },
};
