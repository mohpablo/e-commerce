import { getValidationErrors } from "@/helpers/validation";
import { ORDER_CHANGED_ERROR } from "@/helpers/errors";
import { advanceOrderSchema, deleteStaleOrdersSchema, shippingOrderSchema } from "./order.validation";
import type { ServiceResult } from "@/types/ServiceResult";
import { authorizeAdmin, requireAdminPage } from "@/lib/admin";
import { ADMIN_TABLE_PAGE_SIZE } from "@/constants/admin";
import { adminTableResult } from "@/helpers/adminTable";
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

  const providerOrder = typeof transaction.order === "object" && transaction.order !== null
    ? transaction.order
    : undefined;
  const providerOrderId = providerOrder?.id;
  const paymobOrderId = typeof providerOrderId === "number" && Number.isSafeInteger(providerOrderId) && providerOrderId > 0
    ? String(providerOrderId)
    : undefined;
  // This reference is not in the HMAC and is useful only as a review hint.
  const merchantOrderId = typeof providerOrder?.merchant_order_id === "string"
    ? providerOrder.merchant_order_id
    : undefined;
  function logUnmatchedPayment(reason: string, localOrderId?: string) {
    console.error("Paymob webhook requires manual review:", {
      reason,
      paymobTransactionId,
      orderId: localOrderId,
      paymobOrderId,
      unverifiedMerchantOrderId: merchantOrderId,
      amountCents,
      currency: transaction.currency,
    });
  }

  if (!paymobOrderId) {
    logUnmatchedPayment("Missing or invalid signed Paymob order ID");
    return { body: { status: "Invalid Paymob order ID" }, status: 400 };
  }

  const order = await orderRepository.findByPaymobOrderId(paymobOrderId);
  if (!order) {
    logUnmatchedPayment("Order not found");
    return { body: { status: "Order not found" }, status: 404 };
  }
  if (order.status !== "PENDING") {
    if (order.status === "CANCELLED" && isSuccess && !transaction.pending) {
      logUnmatchedPayment("Successful payment for cancelled order", order.id);
    }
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

  if (!updated) {
    // The order may have been cancelled or deleted after the initial read.
    try {
      const current = await orderRepository.findById(order.id);
      if (!current) logUnmatchedPayment("Order deleted while processing payment", order.id);
      else if (current.status === "CANCELLED" && isSuccess && !transaction.pending) logUnmatchedPayment("Successful payment for cancelled order", order.id);
    } catch (error) {
      logUnmatchedPayment("Unable to check order after Paymob update", order.id);
      console.error("Unable to check order after Paymob update:", error);
    }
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
  const cutoff = Date.now() - DAY_IN_MS;
  return adminTableResult(
    items.map((item) => ({ ...item, total: Number(item.total), canDeleteStale: item.status === "PENDING" && item.createdAt.getTime() < cutoff && item.payments.length === 0 })),
    total,
  );
}


export async function getAdminOrderById(id: string) {
  await requireAdminPage();
  const order = await orderRepository.findAdminById(id);
  return order && { ...order, canDeleteStale: order.status === "PENDING" && order.createdAt.getTime() < Date.now() - DAY_IN_MS && order.payments.length === 0 };
}

export async function getAdminCustomerOrders(userId: string, requested: number) {
  await requireAdminPage();
  const total = await orderRepository.countByCustomer(userId);
  const pages = Math.max(1, Math.ceil(total / 20));
  const page = Math.min(requested, pages);
  const orders = await orderRepository.findCustomerPage(userId, page, 20);
  return { total, pages, page, orders };
}

export async function advanceAdminOrder(id: unknown, from: unknown, target: unknown, updatedAt: unknown): Promise<ServiceResult<{ status: string }>> {
  const auth = await authorizeAdmin();
  if (!auth.authorized) return { success: false, errors: auth.errors };
  const parsed = advanceOrderSchema.safeParse({ id, status: from, target, updatedAt });
  if (!parsed.success) return { success: false, errors: getValidationErrors(parsed.error) };
  const transitions: Record<typeof parsed.data.status, readonly OrderStatus[]> = {
    PENDING: ["CANCELLED"],
    PROCESSING: ["SHIPPED", "CANCELLED"],
    SHIPPED: ["PROCESSING", "DELIVERED", "CANCELLED"],
    DELIVERED: ["SHIPPED"],
  };
  const to = parsed.data.target;
  if (!transitions[parsed.data.status].includes(to)) return { success: false, errors: { _form: ["This status change is not allowed."] } };
  const result = await orderRepository.advanceStatus(parsed.data.id, parsed.data.status, to, new Date(parsed.data.updatedAt));
  if (!result.count) return { success: false, errors: { _form: [ORDER_CHANGED_ERROR] } };
  return { success: true, data: { status: to } };
}

export async function updateAdminOrderShipping(input: unknown): Promise<ServiceResult> {
  const auth = await authorizeAdmin();
  if (!auth.authorized) return { success: false, errors: auth.errors };
  const parsed = shippingOrderSchema.safeParse(input);
  if (!parsed.success) return { success: false, errors: getValidationErrors(parsed.error) };
  const { id, status, updatedAt, name, email, phone, address, city } = parsed.data;
  const result = await orderRepository.updateShipping(id, status, new Date(updatedAt), {
    shippingName: name, shippingEmail: email, shippingPhone: phone, shippingAddress: address, shippingCity: city,
  });
  if (!result.count) return { success: false, errors: { _form: [ORDER_CHANGED_ERROR] } };
  return { success: true };
}

export async function getStaleOrdersPreview(id?: string): Promise<ServiceResult<{ cutoff: string; count: number }>> {
  const auth = await authorizeAdmin();
  if (!auth.authorized) return { success: false, errors: auth.errors };
  if (id !== undefined && (typeof id !== "string" || !id)) return { success: false, errors: { _form: ["Invalid order."] } };
  const cutoff = new Date(Date.now() - DAY_IN_MS);
  const count = await orderRepository.countStaleOrders(cutoff, id);
  return { success: true, data: { cutoff: cutoff.toISOString(), count } };
}

export async function deleteAdminStaleOrders(input: unknown): Promise<ServiceResult<{ count: number }>> {
  const auth = await authorizeAdmin();
  if (!auth.authorized) return { success: false, errors: auth.errors };
  const parsed = deleteStaleOrdersSchema.safeParse(input);
  if (!parsed.success) return { success: false, errors: getValidationErrors(parsed.error) };
  const { id, count } = parsed.data;
  if (id && count !== 1) return { success: false, errors: { _form: ["Invalid order count."] } };
  const cutoff = new Date(parsed.data.cutoff);
  if (cutoff.getTime() > Date.now() - DAY_IN_MS) return { success: false, errors: { _form: ["Invalid cutoff. Refresh the page and try again."] } };
  const deleted = await orderRepository.deleteStaleOrders(cutoff, count, id);
  if (!deleted) return { success: false, errors: { _form: ["Eligible orders changed. Refresh and confirm the new count."] } };
  return { success: true, data: { count } };
}
