import { escapeLikeSearch } from "@/helpers/search";
import { PaymentStatus } from "@/lib/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/lib/generated/prisma/client";
import type { AdminTableRepositoryQuery } from "@/types/adminTable.type";

export const paymentRepository = {
  async findAdminPage({
    page,
    pageSize,
    q,
    status,
    sort,
    orderId,
  }: AdminTableRepositoryQuery) {
    const selectedStatus = Object.values(PaymentStatus).find(
      (value) => value === status,
    );
    const search = escapeLikeSearch(q);
    const where: Prisma.PaymentWhereInput = {
      ...(orderId ? { orderId } : {}),
      ...(selectedStatus ? { status: selectedStatus } : {}),
      ...(q
        ? {
            OR: [
              {
                paymobTransactionId: { contains: search, mode: "insensitive" },
              },
              { paymobOrderId: { contains: search, mode: "insensitive" } },
              { orderId: { contains: search, mode: "insensitive" } },
              {
                order: {
                  is: {
                    OR: [
                      {
                        shippingName: { contains: search, mode: "insensitive" },
                      },
                      {
                        shippingEmail: {
                          contains: search,
                          mode: "insensitive",
                        },
                      },
                    ],
                  },
                },
              },
            ],
          }
        : {}),
    };
    const sorts = {
      newest: { createdAt: "desc" },
      oldest: { createdAt: "asc" },
    } satisfies Record<string, Prisma.PaymentOrderByWithRelationInput>;
    const order = Object.hasOwn(sorts, sort)
      ? sorts[sort as keyof typeof sorts]
      : sorts.newest;
    const [items, total] = await prisma.$transaction([
      prisma.payment.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: [order, { id: "asc" }],
        select: {
          id: true,
          orderId: true,
          paymobTransactionId: true,
          amountCents: true,
          currency: true,
          status: true,
          paymentMethod: true,
          cardSubType: true,
          createdAt: true,
          order: { select: { shippingName: true } },
        },
      }),
      prisma.payment.count({ where }),
    ]);
    return { items, total };
  },

  async getRevenue(startDate: Date, endDate: Date) {
    const revenue = await prisma.payment.aggregate({
      where: {
        status: PaymentStatus.SUCCESS,
        createdAt: {
          gte: startDate,
          lt: endDate,
        },
      },
      _sum: {
        amountCents: true,
      },
    });
    return revenue._sum.amountCents ?? 0;
  },

  async countFailedPayments(startDate: Date, endDate: Date) {
    const failedPaymentsCount = await prisma.payment.count({
      where: {
        status: PaymentStatus.FAILED,
        createdAt: {
          gte: startDate,
          lt: endDate,
        },
      },
    });
    return failedPaymentsCount;
  },

  async getRevenueByDay(startDate: Date, endDate: Date) {
    const payments = await prisma.payment.findMany({
      where: {
        status: PaymentStatus.SUCCESS,
        createdAt: {
          gte: startDate,
          lt: endDate,
        },
      },
      select: {
        amountCents: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: "asc",
      },
    });

    const revenueByDay = new Map<string, number>();

    for (const payment of payments) {
      const day = payment.createdAt.toISOString().split("T")[0];

      const currentRevenue = revenueByDay.get(day) ?? 0;

      revenueByDay.set(day, currentRevenue + payment.amountCents);
    }

    return Array.from(revenueByDay, ([date, revenue]) => ({
      date,
      revenue,
    }));
  },
};
