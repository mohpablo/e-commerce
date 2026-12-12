import { escapeLikeSearch } from "@/helpers/search";
import { PaymentStatus } from "@/lib/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/lib/generated/prisma/client";
import type { AdminPaymentsRepositoryQuery } from "@/types/payment.type";

export const paymentRepository = {
  findAdminById(id: string) {
    return prisma.payment.findUnique({
      where: { id },
      select: { id: true, orderId: true, orderReference: true, reviewReason: true, paymobTransactionId: true, paymobOrderId: true, amountCents: true, currency: true, status: true, paymentMethod: true, cardSubType: true, maskedPan: true, createdAt: true, updatedAt: true,
        order: { select: { shippingName: true, shippingEmail: true, total: true, status: true, userId: true } } },
    });
  },

  async findAdminPage({
    page,
    pageSize,
    q,
    status,
    sort,
    orderId,
    review,
  }: AdminPaymentsRepositoryQuery) {
    const selectedStatus = Object.values(PaymentStatus).find(
      (value) => value === status,
    );
    const search = escapeLikeSearch(q);
    const where: Prisma.PaymentWhereInput = {
      ...(orderId ? { orderId } : {}),
      ...(review ? { reviewReason: { not: null } } : {}),
      ...(selectedStatus ? { status: selectedStatus } : {}),
      ...(q
        ? {
            OR: [
              {
                paymobTransactionId: { contains: search, mode: "insensitive" },
              },
              { paymobOrderId: { contains: search, mode: "insensitive" } },
              { orderId: { contains: search, mode: "insensitive" } },
              { orderReference: { contains: search, mode: "insensitive" } },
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
          orderReference: true,
          reviewReason: true,
          paymobTransactionId: true,
          paymobOrderId: true,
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

  async getSuccessfulSpendByCustomers(userIds: readonly string[]) {
    if (!userIds.length) return [];
    return prisma.$queryRaw<Array<{ userId: string; currency: string; amountCents: bigint }>>(Prisma.sql`
      SELECT o."userId", p."currency", SUM(p."amountCents") AS "amountCents"
      FROM "Payment" p JOIN "Order" o ON o."id" = p."orderId"
      WHERE o."userId" IN (${Prisma.join([...userIds])}) AND p."status" = 'SUCCESS' AND p."reviewReason" IS NULL
      GROUP BY o."userId", p."currency"
      ORDER BY o."userId", p."currency"
    `);
  },

  async getRevenue(startDate: Date, endDate: Date) {
    const revenue = await prisma.payment.aggregate({
      where: {
        status: PaymentStatus.SUCCESS,
        orderId: { not: null },
        reviewReason: null,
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
        orderId: { not: null },
        reviewReason: null,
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
