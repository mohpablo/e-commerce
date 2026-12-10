import { prisma } from "@/lib/prisma";
import { OrderStatus, PaymentStatus } from "@/lib/generated/prisma/enums";
import { CreateOrderData } from "@/types/order.type";

export const orderRepository = {
  create(data: CreateOrderData) {
    return prisma.order.create({
      data,
      include: { items: true },
    });
  },

  findById(id: string) {
    return prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });
  },

  findByUserId(userId: string) {
    return prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: { items: true },
    });
  },

  async updateStatusAndCreatePayment(
    orderId: string,
    orderStatus: OrderStatus,
    paymentData: {
      paymobTransactionId: string;
      paymobOrderId: string;
      amountCents: number;
      currency: string;
      status: PaymentStatus;
      paymentMethod?: string;
      cardSubType?: string;
      maskedPan?: string;
    },
  ) {
    return prisma.$transaction([
      prisma.order.update({
        where: { id: orderId },
        data: { status: orderStatus },
      }),
      prisma.payment.create({
        data: {
          orderId,
          ...paymentData,
        },
      }),
    ]);
  },

  async countOrders(startDate: Date, endDate: Date) {
    return prisma.order.count({
      where: {
        createdAt: {
          gte: startDate,
          lt: endDate,
        },
      },
    });
  },

  async getOrdersByStatus(startDate: Date, endDate: Date) {
    return prisma.order.groupBy({
      by: ["status"],
      where: {
        createdAt: {
          gte: startDate,
          lt: endDate,
        },
      },
      _count: {
        _all: true,
      },
    });
  },

  async countPendingOrders() {
    return prisma.order.count({
      where: {
        status: OrderStatus.PENDING,
      },
    });
  },

  async countStuckPendingOrders(cutoffDate: Date) {
    return prisma.order.count({
      where: {
        status: OrderStatus.PENDING,
        createdAt: {
          lt: cutoffDate,
        },
      },
    });
  },

  async getRecentOrders() {
    return prisma.order.findMany({
      take: 5,
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        shippingName: true,
        total: true,
        status: true,
        createdAt: true,
      },
    });
  },

  async getTopProducts(startDate: Date, endDate: Date) {
    const topProducts = await prisma.orderItem.groupBy({
      by: ["productId"],
      where: {
        order: {
          is: {
            createdAt: {
              gte: startDate,
              lt: endDate,
            },
            status: {
              not: OrderStatus.CANCELLED,
            },
          },
        },
      },
      _sum: {
        quantity: true,
      },
      orderBy: {
        _sum: {
          quantity: "desc",
        },
      },
      take: 5,
    });

    const products = await prisma.product.findMany({
      where: {
        id: {
          in: topProducts.map((item) => item.productId),
        },
      },
      select: {
        id: true,
        name: true,
      },
    });

    const productMap = new Map(
      products.map((product) => [product.id, product.name]),
    );

    return topProducts.map((item) => ({
      productId: item.productId,
      productName: productMap.get(item.productId) ?? "Unknown",
      quantity: item._sum.quantity ?? 0,
    }));
  },
};
