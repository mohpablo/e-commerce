import { escapeLikeSearch } from "@/helpers/search";
import { prisma } from "@/lib/prisma";
import { OrderStatus, PaymentStatus } from "@/lib/generated/prisma/enums";
import { CreateOrderData } from "@/types/order.type";
import { Prisma } from "@/lib/generated/prisma/client";
import type { AdminOrdersRepositoryQuery } from "@/types/order.type";

function staleOrdersWhere(cutoff: Date, id?: string): Prisma.OrderWhereInput {
  return { ...(id ? { id } : {}), status: OrderStatus.PENDING, createdAt: { lt: cutoff }, payments: { none: {} } };
}

class StaleOrdersChanged extends Error {}

export const orderRepository = {
  findAdminById(id: string) {
    return prisma.order.findUnique({ where: { id }, include: { items: true, payments: { orderBy: { createdAt: "desc" } }, user: { select: { role: true } } } });
  },

  countByCustomer(userId: string) {
    return prisma.order.count({ where: { userId } });
  },

  findCustomerPage(userId: string, page: number, pageSize: number) {
    return prisma.order.findMany({ where: { userId }, orderBy: [{ createdAt: "desc" }, { id: "asc" }], skip: (page - 1) * pageSize, take: pageSize, select: { id: true, status: true, total: true, createdAt: true } });
  },

  advanceStatus(id: string, from: OrderStatus, to: OrderStatus, updatedAt: Date) {
    return prisma.order.updateMany({ where: { id, status: from, updatedAt }, data: { status: to } });
  },

  updateShipping(id: string, status: OrderStatus, updatedAt: Date, data: { shippingName: string; shippingEmail: string; shippingPhone: string; shippingAddress: string; shippingCity: string }) {
    return prisma.order.updateMany({ where: { id, status, updatedAt }, data });
  },

  countStaleOrders(cutoff: Date, id?: string) {
    return prisma.order.count({ where: staleOrdersWhere(cutoff, id) });
  },

  async deleteStaleOrders(cutoff: Date, expected: number, id?: string) {
    try {
      return await prisma.$transaction(async (tx) => {
        const result = await tx.order.deleteMany({ where: staleOrdersWhere(cutoff, id) });
        if (result.count !== expected) throw new StaleOrdersChanged();
        return true;
      });
    } catch (error) {
      if (error instanceof StaleOrdersChanged) return false;
      throw error;
    }
  },

  async createWithActiveProducts(
    data: CreateOrderData,
    productIds: readonly string[],
  ) {
    const ids = [...new Set(productIds)].sort();
    if (ids.length === 0) return null;

    return prisma.$transaction(async (tx) => {
      // Lock in a consistent order so archiving cannot race order creation.
      const active = await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`
        SELECT "id" FROM "Product"
        WHERE "id" IN (${Prisma.join(ids)}) AND "archivedAt" IS NULL
        ORDER BY "id" FOR UPDATE
      `);
      if (active.length !== ids.length) return null;
      return tx.order.create({ data, include: { items: true } });
    });
  },

  async findAdminPage({
    page,
    pageSize,
    q,
    status,
    sort,
    customerId,
    orderId,
  }: AdminOrdersRepositoryQuery) {
    const selectedStatus = Object.values(OrderStatus).find(
      (value) => value === status,
    );
    const search = escapeLikeSearch(q);
    const where: Prisma.OrderWhereInput = {
      ...(customerId ? { userId: customerId } : {}),
      ...(orderId ? { id: orderId } : {}),
      ...(selectedStatus ? { status: selectedStatus } : {}),
      ...(q
        ? {
            OR: [
              { id: { contains: search, mode: "insensitive" } },
              { shippingName: { contains: search, mode: "insensitive" } },
              { shippingEmail: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    };
    const sorts = {
      newest: { createdAt: "desc" },
      oldest: { createdAt: "asc" },
      "total-desc": { total: "desc" },
      "total-asc": { total: "asc" },
    } satisfies Record<string, Prisma.OrderOrderByWithRelationInput>;
    const order = Object.hasOwn(sorts, sort)
      ? sorts[sort as keyof typeof sorts]
      : sorts.newest;
    const [items, total] = await prisma.$transaction([
      prisma.order.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: [order, { id: "asc" }],
        select: {
          id: true,
          shippingName: true,
          shippingEmail: true,
          status: true,
          total: true,
          createdAt: true,
          _count: { select: { items: true } },
          payments: { orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: 1, select: { status: true } },
        },
      }),
      prisma.order.count({ where }),
    ]);
    return { items, total };
  },

  findById(id: string) {
    return prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });
  },

  findByPaymobOrderId(paymobOrderId: string) {
    return prisma.order.findUnique({ where: { paymobOrderId } });
  },

  bindPaymobOrder(id: string, paymobOrderId: string) {
    return prisma.order.updateMany({
      where: { id, status: OrderStatus.PENDING, paymobOrderId: null },
      data: { paymobOrderId },
    });
  },

  findResultForUser(userId: string, orderId: string) {
    return prisma.order.findFirst({
      where: { id: orderId, userId },
      select: {
        id: true, status: true, total: true,
        payments: { orderBy: { createdAt: "desc" }, take: 1, select: { paymobTransactionId: true } },
      },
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
    return prisma.$transaction(async (tx) => {
      const updated = await tx.order.updateMany({
        where: { id: orderId, status: OrderStatus.PENDING },
        data: { status: orderStatus },
      });
      if (!updated.count) return false;
      await tx.payment.create({ data: { orderId, ...paymentData } });
      return true;
    });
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
