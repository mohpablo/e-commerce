import { getValidationErrors } from "@/helpers/validation";
import { advanceOrderSchema } from "./order.validation";
import type { ServiceResult } from "@/types/ServiceResult";
import { authorizeAdmin, requireAdminPage } from "@/lib/admin";
import { ADMIN_TABLE_PAGE_SIZE } from "@/constants/admin";
import type { AdminOrdersQuery } from "@/types/order.type";
import { DAY_IN_MS } from "@/constants/dashboard";
import {
  getPercentageChange,
  getPreviousPeriodStart,
} from "@/helpers/dashboard";
import { orderRepository } from "@/repositories/order.repository";
import { User } from "better-auth";
import { CheckoutInput } from "../checkout/checkout.validation";
import type { CheckoutPricing } from "@/helpers/checkoutPricing";
import { PaymobTransactionObject } from "@/types/payment.type";
import { OrderStatus } from "@/lib/generated/prisma/enums";
import { OrderDashboardStats } from "@/types/order.type";

export async function createOrder(
  user: User,
  checkoutData: CheckoutInput,
  pricing: CheckoutPricing,
) {
  return await orderRepository.createWithActiveProducts(
    {
      userId: user.id,
      status: "PENDING",
      subtotal: pricing.subtotalInCents / 100,
      shippingCost: pricing.shippingInCents / 100,
      total: pricing.totalInCents / 100,
      shippingName: user.name || "Customer",
      shippingEmail: user.email,
      shippingPhone: checkoutData.phone,
      shippingAddress: checkoutData.address,
      shippingCity: checkoutData.city,
      items: {
        create: pricing.lines.map(({ item, unitPriceInCents, subtotalInCents }) => ({
          productId: item.product.id,
          productName: item.product.name,
          unitPrice: unitPriceInCents / 100,
          quantity: item.quantity,
          subtotal: subtotalInCents / 100,
        })),
      },
    },
    pricing.lines.map(({ item }) => item.product.id),
  );
}

export function getUserOrderResult(userId: string, orderId: string) {
  return orderRepository.findResultForUser(userId, orderId);
}

export function getUserOrders(userId: string) {
  return orderRepository.findByUserId(userId);
}

export async function handlePaymobWebhook(
  transaction: PaymobTransactionObject,
): Promise<{ body: Record<string, string>; status: number }> {
  const paymobTransactionId = String(transaction.id);
  const isSuccess = transaction.success;
  const amountCents = transaction.amount_cents;

  let paymobOrderId = "";
  let localOrderId: string | undefined;

  if (typeof transaction.order === "object" && transaction.order !== null) {
    paymobOrderId = String(transaction.order.id);

    if (
      "merchant_order_id" in transaction.order &&
      typeof transaction.order.merchant_order_id === "string"
    ) {
      localOrderId = transaction.order.merchant_order_id;
    }
  } else if (typeof transaction.order === "number") {
    paymobOrderId = String(transaction.order);
  }

  if (!localOrderId) {
    return { body: { status: "Missing merchant order ID" }, status: 400 };
  }

  const order = await orderRepository.findById(localOrderId);

  if (!order) {
    return { body: { status: "Order not found" }, status: 404 };
  }

  if (order.status !== "PENDING") {
    return { body: { status: "Already processed" }, status: 200 };
  }
  if (transaction.pending) {
    return { body: { status: "Payment pending" }, status: 202 };
  }
  if (!Number.isSafeInteger(amountCents) || amountCents !== order.total.mul(100).toNumber() || transaction.currency !== "EGP") {
    return { body: { status: "Payment amount or currency does not match order" }, status: 400 };
  }

  let updated: boolean;
  if (isSuccess) {
    updated = await orderRepository.updateStatusAndCreatePayment(order.id, "PROCESSING", {
      paymobTransactionId,
      paymobOrderId,
      amountCents,
      currency: transaction.currency || "EGP",
      status: "SUCCESS",
      paymentMethod:
        transaction.source_data?.sub_type ||
        transaction.source_data?.type ||
        "Card",
      cardSubType: transaction.source_data?.sub_type,
      maskedPan: transaction.source_data?.pan,
    });
  } else {
    updated = await orderRepository.updateStatusAndCreatePayment(order.id, "CANCELLED", {
      paymobTransactionId,
      paymobOrderId,
      amountCents,
      currency: transaction.currency || "EGP",
      status: "FAILED",
    });
  }

  return { body: { status: updated ? "success" : "Already processed" }, status: 200 };
}

export async function getOrderDashboardStats(
  startDate: Date,
  endDate: Date,
): Promise<OrderDashboardStats> {
  await requireAdminPage();
  const previousStart = getPreviousPeriodStart(startDate, endDate);

  const cutoffDate = new Date(Date.now() - DAY_IN_MS);

  const [
    currentOrders,
    previousOrders,
    ordersByStatus,
    pendingOrders,
    stuckPendingOrders,
    recentOrders,
    topProducts,
  ] = await Promise.all([
    orderRepository.countOrders(startDate, endDate),

    orderRepository.countOrders(previousStart, startDate),

    orderRepository.getOrdersByStatus(startDate, endDate),

    orderRepository.countPendingOrders(),

    orderRepository.countStuckPendingOrders(cutoffDate),

    orderRepository.getRecentOrders(),

    orderRepository.getTopProducts(startDate, endDate),
  ]);

  const percentageChange = getPercentageChange(currentOrders, previousOrders);

  const statusStats = Object.values(OrderStatus).map((status) => ({
    status,
    count:
      ordersByStatus.find((item) => item.status === status)?._count._all ?? 0,
  }));

  return {
    orders: {
      current: currentOrders,
      previous: previousOrders,
      percentageChange,
    },

    ordersByStatus: statusStats,

    pendingOrders,

    stuckPendingOrders,

    recentOrders: recentOrders.map((order) => ({
      ...order,
      total: Number(order.total),
    })),

    topProducts,
  };
}

export async function getAdminOrders(query: AdminOrdersQuery) {
  await requireAdminPage();
  const { items, total } = await orderRepository.findAdminPage({
    ...query,
    pageSize: ADMIN_TABLE_PAGE_SIZE,
  });
  return {
    items: items.map((item) => ({ ...item, total: Number(item.total) })),
    total,
    totalPages: Math.max(1, Math.ceil(total / ADMIN_TABLE_PAGE_SIZE)),
  };
}


export async function getAdminOrderById(id: string) {
  await requireAdminPage();
  return orderRepository.findAdminById(id);
}

export async function getAdminCustomerOrders(userId: string, requested: number) {
  await requireAdminPage();
  const total = await orderRepository.countByCustomer(userId);
  const pages = Math.max(1, Math.ceil(total / 20));
  const page = Math.min(requested, pages);
  const orders = await orderRepository.findCustomerPage(userId, page, 20);
  return { total, pages, page, orders };
}

export async function advanceAdminOrder(id: unknown, from: unknown): Promise<ServiceResult<{ status: string }>> {
  const auth = await authorizeAdmin();
  if (!auth.authorized) return { success: false, errors: auth.errors };
  const parsed = advanceOrderSchema.safeParse({ id, status: from });
  if (!parsed.success) return { success: false, errors: getValidationErrors(parsed.error) };
  const to = parsed.data.status === "PROCESSING" ? "SHIPPED" : "DELIVERED";
  const result = await orderRepository.advanceStatus(parsed.data.id, parsed.data.status, to);
  if (!result.count) return { success: false, errors: { _form: ["The order changed. Refresh the page and try again."] } };
  return { success: true, data: { status: to } };
}
