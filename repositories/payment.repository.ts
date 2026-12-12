import { PaymentStatus } from "@/lib/generated/prisma/enums";
import { prisma } from "@/lib/prisma";

export const paymentRepository = {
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
