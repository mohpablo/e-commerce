import { escapeLikeSearch } from "@/helpers/search";
import { prisma } from "@/lib/prisma";
import { cartRepository } from "./cart.repository";
import { OrderClosureReason, OrderStatus, PaymentReviewReason, PaymentStatus, ReservationState } from "@/lib/generated/prisma/enums";
import { CreateOrderData } from "@/types/order.type";
import { Prisma } from "@/lib/generated/prisma/client";
import type { AdminOrdersRepositoryQuery } from "@/types/order.type";

export const RESERVATION_SWEEP_BATCH_SIZE = 50;

function staleOrdersWhere(cutoff: Date, id?: string): Prisma.OrderWhereInput {
  return {
    ...(id ? { id } : {}),
    status: OrderStatus.PENDING,
    createdAt: { lt: cutoff },
    payments: { none: {} },
    OR: [
      { reservationState: ReservationState.NONE },
      { reservationState: ReservationState.HELD, reservationExpiresAt: { lte: new Date() } },
    ],
  };
}

class StaleOrdersChanged extends Error {}
class ProductUnavailable extends Error {}

function compareProductIds(a: string, b: string) {
  return a < b ? -1 : a > b ? 1 : 0;
}

async function restoreStock(tx: Prisma.TransactionClient, orderIds: readonly string[]) {
  if (!orderIds.length) return;
  const quantities = await tx.orderItem.groupBy({
    by: ["productId"],
    where: { orderId: { in: [...orderIds] } },
    _sum: { quantity: true },
  });

  for (const { productId, _sum } of quantities.sort((a, b) => compareProductIds(a.productId, b.productId))) {
    await tx.product.update({
      where: { id: productId },
      data: { stock: { increment: _sum.quantity ?? 0 }, stockVersion: { increment: 1 } },
    });
  }
}

async function markCancelled(
  tx: Prisma.TransactionClient,
  where: Prisma.OrderWhereInput,
  closureReason: OrderClosureReason,
  heldOnly = false,
) {
  const held = await tx.order.updateMany({
    where: { AND: [where, { reservationState: ReservationState.HELD }] },
    data: { status: OrderStatus.CANCELLED, closureReason, reservationState: ReservationState.RELEASED, checkoutSecret: null },
  });
  if (held.count) return { count: held.count, released: true };
  if (heldOnly) return { count: 0, released: false };

  const result = await tx.order.updateMany({
    where: { AND: [where, { reservationState: { not: ReservationState.HELD } }] },
    data: { status: OrderStatus.CANCELLED, closureReason },
  });
  return { count: result.count, released: false };
}

type ReservationLine = { productId: string; quantity: number; unitPriceInCents: number };
type CheckoutLine = ReservationLine & { cartItemId: string };

async function reserveStock(
  tx: Prisma.TransactionClient,
  data: CreateOrderData,
  lines: readonly ReservationLine[],
  reservationExpiresAt: Date,
) {
  if (!lines.length) throw new ProductUnavailable();
  for (const { productId, quantity, unitPriceInCents } of [...lines].sort((a, b) => compareProductIds(a.productId, b.productId))) {
    if (!Number.isSafeInteger(quantity) || quantity <= 0) throw new ProductUnavailable();
    const updated = await tx.product.updateMany({
      where: {
        id: productId,
        archivedAt: null,
        stock: { gte: quantity },
        price: new Prisma.Decimal(unitPriceInCents).div(100),
      },
      data: { stock: { decrement: quantity }, stockVersion: { increment: 1 } },
    });
    if (updated.count !== 1) throw new ProductUnavailable();
  }
  return tx.order.create({
    data: { ...data, reservationState: ReservationState.HELD, reservationExpiresAt },
    include: { items: true },
  });
}

type ProviderPayment = {
  paymobTransactionId: string;
  paymobOrderId: string | null;
  amountCents: number;
  currency: string;
  status: "SUCCESS" | "FAILED";
  paymentMethod?: string | null;
  cardSubType?: string | null;
  maskedPan?: string | null;
};

type PaymentOutcome = "APPLIED" | "RECORDED_FOR_REVIEW" | "DUPLICATE" | "MISMATCH" | "UNKNOWN" | "CONFLICT";

async function lockProviderOrder(tx: Prisma.TransactionClient, id: string) {
  // The binding and the webhook must agree which one sees an unmatched payment.
  // Cast the void result so Prisma does not try to deserialize a PostgreSQL void.
  await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtextextended(${"paymob-order:" + id}, 0))::text`;
}

async function applyProviderPayment(
  tx: Prisma.TransactionClient,
  input: ProviderPayment,
): Promise<PaymentOutcome> {
  const existing = await tx.payment.findUnique({ where: { paymobTransactionId: input.paymobTransactionId } });
  if (existing && existing.paymobOrderId !== input.paymobOrderId) return "CONFLICT";

  const matchingOrder = input.paymobOrderId
    ? await tx.order.findUnique({
        where: { paymobOrderId: input.paymobOrderId },
        select: { id: true, userId: true },
      })
    : null;

  if (existing?.status === PaymentStatus.REFUNDED) return "DUPLICATE";
  if (existing?.status === PaymentStatus.SUCCESS) {
    if (existing.reviewReason === PaymentReviewReason.AMOUNT_OR_CURRENCY_MISMATCH) return "MISMATCH";
    if (existing.reviewReason !== PaymentReviewReason.UNKNOWN_ORDER || !matchingOrder || input.status !== "SUCCESS") {
      return "DUPLICATE";
    }
    // Reconcile the originally verified payment, not values from a subsequent delivery.
    input = { ...input, amountCents: existing.amountCents, currency: existing.currency,
      paymentMethod: existing.paymentMethod, cardSubType: existing.cardSubType, maskedPan: existing.maskedPan };
  } else if (existing?.status === PaymentStatus.FAILED && input.status === "FAILED") {
    return "DUPLICATE";
  }

  if (matchingOrder) {
    // Match the lock order used by checkout/cart changes: shopper, order, then products.
    await cartRepository.lockUser(matchingOrder.userId, tx);
    await tx.$queryRaw`SELECT "id" FROM "Order" WHERE "id" = ${matchingOrder.id} FOR UPDATE`;
  }
  const order = matchingOrder ? await tx.order.findUnique({ where: { id: matchingOrder.id } }) : null;
  const matchesTotal = order && input.amountCents === order.total.mul(100).toNumber() && input.currency === "EGP";

  async function save(reviewReason: PaymentReviewReason | null) {
    const data = {
      ...input,
      orderId: order?.id ?? null,
      orderReference: order?.id ?? existing?.orderReference ?? matchingOrder?.id ?? null,
      reviewReason,
    };
    if (existing) {
      await tx.payment.update({ where: { id: existing.id }, data });
    } else {
      await tx.payment.create({ data });
    }
  }

  if (input.status === "FAILED") {
    if (!order) return "UNKNOWN";
    if (!matchesTotal) return "MISMATCH";
    if (order.status !== OrderStatus.PENDING) return "DUPLICATE";
    const cancelled = await markCancelled(tx, { id: order.id, status: OrderStatus.PENDING }, OrderClosureReason.PAYMENT_FAILED);
    if (!cancelled.count) return "DUPLICATE";
    if (cancelled.released) await restoreStock(tx, [order.id]);
    await save(null);
    return "APPLIED";
  }

  let reviewReason: PaymentReviewReason | null = null;
  if (!order) {
    reviewReason = !input.paymobOrderId
      ? PaymentReviewReason.MISSING_PROVIDER_ORDER
      : matchingOrder || existing?.orderReference
        ? PaymentReviewReason.ORDER_DELETED
        : PaymentReviewReason.UNKNOWN_ORDER;
  } else if (!matchesTotal) {
    reviewReason = PaymentReviewReason.AMOUNT_OR_CURRENCY_MISMATCH;
  } else if (order.reservationState === ReservationState.RELEASED || order.status === OrderStatus.CANCELLED) {
    reviewReason = order.closureReason === OrderClosureReason.EXPIRED
      ? PaymentReviewReason.EXPIRED_RESERVATION : PaymentReviewReason.CANCELLED_ORDER;
  } else if (order.status !== OrderStatus.PENDING) {
    reviewReason = PaymentReviewReason.ADDITIONAL_PAYMENT;
  } else if (order.reservationState !== ReservationState.HELD) {
    reviewReason = PaymentReviewReason.LEGACY_ORDER;
  } else {
    // An elapsed deadline alone is not a release. Holding the order row prevents
    // cancellation or expiry from winning between this check and settlement.
    await tx.order.update({
      where: { id: order.id },
      data: { status: OrderStatus.PROCESSING, reservationState: ReservationState.CONSUMED, checkoutSecret: null },
    });
    await cartRepository.removePurchasedItems(tx, order.userId, order.id);
  }
  await save(reviewReason);
  if (reviewReason === PaymentReviewReason.AMOUNT_OR_CURRENCY_MISMATCH) return "MISMATCH";
  return reviewReason ? "RECORDED_FOR_REVIEW" : "APPLIED";
}

async function reconcileProviderBinding(tx: Prisma.TransactionClient, paymobOrderId: string) {
  const unmatched = await tx.payment.findMany({
    where: { paymobOrderId, status: PaymentStatus.SUCCESS, reviewReason: PaymentReviewReason.UNKNOWN_ORDER },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
  });
  let settled = false;
  for (const { paymobTransactionId, amountCents, currency, paymentMethod, cardSubType, maskedPan } of unmatched) {
    const outcome = await applyProviderPayment(tx, {
      paymobTransactionId, paymobOrderId, amountCents, currency, paymentMethod, cardSubType, maskedPan, status: "SUCCESS",
    });
    if (outcome === "APPLIED") settled = true;
  }
  return settled;
}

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
    const where = { id, status: from, updatedAt };
    if (to !== OrderStatus.CANCELLED) {
      return prisma.order.updateMany({ where, data: { status: to } });
    }

    return prisma.$transaction(async (tx) => {
      const result = await markCancelled(tx, where, OrderClosureReason.ADMIN_CANCELLED);
      if (result.released) await restoreStock(tx, [id]);
      return { count: result.count };
    });
  },

  updateShipping(id: string, status: OrderStatus, updatedAt: Date, data: { shippingName: string; shippingEmail: string; shippingPhone: string; shippingAddress: string; shippingCity: string }) {
    return prisma.order.updateMany({ where: { id, status, updatedAt }, data });
  },

  countStaleOrders(cutoff: Date, id?: string) {
    return prisma.order.count({ where: staleOrdersWhere(cutoff, id) });
  },

  async cancelStaleOrders(cutoff: Date, expected: number, id?: string) {
    const where = staleOrdersWhere(cutoff, id);
    try {
      return await prisma.$transaction(async (tx) => {
        const orders = await tx.order.findMany({
          where,
          select: { id: true },
          orderBy: { id: "asc" },
        });
        if (orders.length !== expected) throw new StaleOrdersChanged();
        const released: string[] = [];
        for (const order of orders) {
          const result = await markCancelled(tx, { AND: [where, { id: order.id }] }, OrderClosureReason.STALE_CANCELLED);
          if (!result.count) throw new StaleOrdersChanged();
          if (result.released) released.push(order.id);
        }
        await restoreStock(tx, released);
        return true;
      });
    } catch (error) {
      if (error instanceof StaleOrdersChanged) return false;
      throw error;
    }
  },

  async cancelHeldOrder(id: string, reason: "INTENTION_FAILED" | "EXPIRED", expiredBy?: Date) {
    return prisma.$transaction(async (tx) => {
      const result = await markCancelled(tx, {
        id,
        status: OrderStatus.PENDING,
        ...(expiredBy ? { reservationExpiresAt: { lte: expiredBy } } : {}),
      }, reason, true);
      if (result.released) await restoreStock(tx, [id]);
      return result.released;
    });
  },

  async releaseExpiredReservations(productIds?: readonly string[], now = new Date()) {
    if (productIds?.length === 0) return { examined: 0, released: 0 };
    let examined = 0;
    let released = 0;
    while (true) {
      const orders = await prisma.order.findMany({
        where: {
          reservationState: ReservationState.HELD,
          reservationExpiresAt: { lte: now },
          ...(productIds ? { items: { some: { productId: { in: [...productIds] } } } } : {}),
        },
        orderBy: [{ reservationExpiresAt: "asc" }, { id: "asc" }],
        select: { id: true },
        take: RESERVATION_SWEEP_BATCH_SIZE,
      });
      examined += orders.length;
      for (const { id } of orders) {
        if (await orderRepository.cancelHeldOrder(id, OrderClosureReason.EXPIRED, now)) released++;
      }
      if (!productIds || orders.length < RESERVATION_SWEEP_BATCH_SIZE) break;
    }
    return { examined, released };
  },

  async createWithStockReservation(data: CreateOrderData, lines: readonly ReservationLine[], reservationExpiresAt: Date) {
    try {
      return await prisma.$transaction((tx) => reserveStock(tx, data, lines, reservationExpiresAt));
    } catch (error) {
      if (error instanceof ProductUnavailable) return null;
      throw error;
    }
  },

  findCheckoutAttempt(userId: string, requestKey: string) {
    return prisma.checkoutAttempt.findUnique({
      where: { userId_requestKey: { userId, requestKey } },
      include: { order: true },
    });
  },

  async beginCheckout(
    data: CreateOrderData,
    lines: readonly CheckoutLine[],
    requestKey: string,
    fingerprint: string,
    reservationExpiresAt: Date,
  ) {
    const userId = data.userId;
    try {
      return await prisma.$transaction(async (tx) => {
        await cartRepository.lockUser(userId, tx);
        const attempt = await tx.checkoutAttempt.findUnique({
          where: { userId_requestKey: { userId, requestKey } },
          include: { order: true },
        });
        if (attempt) return { order: attempt.order, createIntention: false };

        const cart = await cartRepository.findByUserId(userId, tx);
        const expected = new Map(lines.map((line) => [line.cartItemId, line]));
        if (!cart || cart.items.length !== lines.length || cart.items.some((item) => {
          const line = expected.get(item.id);
          return !line || line.productId !== item.productId || line.quantity !== item.quantity ||
            !item.product.price.mul(100).equals(line.unitPriceInCents);
        })) throw new ProductUnavailable();

        const active = await tx.order.findFirst({
          where: { userId, reservationState: ReservationState.HELD },
          include: { items: { select: { productId: true } } },
        });
        const now = new Date();
        if (active?.checkoutFingerprint === fingerprint && active.reservationExpiresAt && active.reservationExpiresAt > now) {
          await tx.checkoutAttempt.create({ data: { userId, requestKey, orderId: active.id } });
          return { order: active, createIntention: false };
        }

        if (active) {
          const cancelled = await markCancelled(tx, { id: active.id, status: OrderStatus.PENDING },
            active.reservationExpiresAt && active.reservationExpiresAt <= now
              ? OrderClosureReason.EXPIRED : OrderClosureReason.CHECKOUT_REPLACED, true);
          if (cancelled.released) {
            // Lock both carts' products in the same order used by reserveStock and restoreStock.
            const productIds = [...new Set([...active.items, ...lines].map(({ productId }) => productId))];
            await tx.$queryRaw`
              SELECT "id" FROM "Product" WHERE "id" IN (${Prisma.join(productIds)})
              ORDER BY "id" COLLATE "C" FOR UPDATE
            `;
            await restoreStock(tx, [active.id]);
          }
        }
        const order = await reserveStock(tx, { ...data, checkoutFingerprint: fingerprint }, lines, reservationExpiresAt);
        // Only this transaction's caller is allowed to make the Paymob request.
        await tx.checkoutAttempt.create({ data: { userId, requestKey, orderId: order.id } });
        return { order, createIntention: true };
      });
    } catch (error) {
      if (error instanceof ProductUnavailable) return null;
      throw error;
    }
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
          reservationState: true,
          reservationExpiresAt: true,
          total: true,
          createdAt: true,
          _count: { select: { items: true } },
          payments: { orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: 1, select: { status: true, reviewReason: true } },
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

  bindPaymobOrder(
    id: string,
    paymobOrderId: string,
    reservationExpiresAt: Date,
    session?: { checkoutSecret: string; checkoutSessionUntil: Date },
  ) {
    return prisma.$transaction(async (tx) => {
      await lockProviderOrder(tx, paymobOrderId);
      const order = await tx.order.findUnique({ where: { id }, select: { userId: true } });
      if (!order) return { count: 0, settled: false };
      await cartRepository.lockUser(order.userId, tx);
      const result = await tx.order.updateMany({
        where: {
          id, status: OrderStatus.PENDING, reservationState: ReservationState.HELD, paymobOrderId: null,
        },
        data: { paymobOrderId, reservationExpiresAt, ...session },
      });
      const settled = result.count > 0 && await reconcileProviderBinding(tx, paymobOrderId);
      return { ...result, settled };
    });
  },

  bindClosedCheckout(id: string, paymobOrderId: string) {
    // Retain and reconcile the provider reference without reopening checkout.
    return prisma.$transaction(async (tx) => {
      await lockProviderOrder(tx, paymobOrderId);
      const order = await tx.order.findUnique({ where: { id }, select: { userId: true } });
      if (!order) return { count: 0 };
      await cartRepository.lockUser(order.userId, tx);
      const result = await tx.order.updateMany({
        where: { id, status: OrderStatus.CANCELLED, paymobOrderId: null },
        data: { paymobOrderId },
      });
      if (result.count) await reconcileProviderBinding(tx, paymobOrderId);
      return result;
    });
  },

  findResultForUser(userId: string, orderId: string) {
    return prisma.order.findFirst({
      where: { id: orderId, userId },
      select: {
        id: true, status: true, total: true,
        payments: { where: { reviewReason: null }, orderBy: { createdAt: "desc" }, take: 1, select: { paymobTransactionId: true } },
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

  recordProviderPayment(input: ProviderPayment) {
    return prisma.$transaction(async (tx) => {
      // Also serialize replays whose signed order ID is absent.
      await lockProviderOrder(tx, input.paymobOrderId ?? `unlinked:${input.paymobTransactionId}`);
      return applyProviderPayment(tx, input);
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
