import { getValidationErrors } from "@/helpers/validation";
import { ORDER_CHANGED_ERROR } from "@/helpers/errors";
import { advanceOrderSchema, cancelStaleOrdersSchema, shippingOrderSchema } from "./order.validation";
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
import { OrderStatus, ReservationState } from "@/lib/generated/prisma/enums";
import { OrderDashboardStats } from "@/types/order.type";

export async function createOrder(
  user: User,
  checkoutData: CheckoutInput,
  pricing: CheckoutPricing,
  reservationExpiresAt: Date,
  attempt: { requestKey: string; fingerprint: string },
) {
  return orderRepository.beginCheckout(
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
          checkoutCartItemId: item.id,
          checkoutQuantity: item.quantity,
          subtotal: subtotalInCents / 100,
        })),
      },
    },
    pricing.lines.map(({ item, unitPriceInCents }) => ({
      productId: item.product.id,
      quantity: item.quantity,
      cartItemId: item.id,
      unitPriceInCents,
    })),
    attempt.requestKey,
    attempt.fingerprint,
    reservationExpiresAt,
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
  if (!Number.isSafeInteger(transaction.id) || transaction.id <= 0) {
    return { body: { status: "Invalid Paymob transaction ID" }, status: 400 };
  }

  const providerOrderId = typeof transaction.order === "object" && transaction.order !== null
    ? transaction.order.id : undefined;
  const paymobOrderId = typeof providerOrderId === "number" &&
    Number.isSafeInteger(providerOrderId) && providerOrderId > 0 ? String(providerOrderId) : null;
  const paymobTransactionId = String(transaction.id);

  if ([
    transaction.pending, transaction.success, transaction.is_refunded,
    transaction.is_voided, transaction.is_auth, transaction.is_capture,
  ].some((flag) => typeof flag !== "boolean")) {
    return { body: { status: "Invalid Paymob payment status" }, status: 400 };
  }

  if (transaction.is_refunded === true) {
    console.info("Paymob refund callback received; no order or stock change", { paymobTransactionId, paymobOrderId });
    return { body: { status: "Refund acknowledged" }, status: 200 };
  }
  if (transaction.is_voided === true) {
    console.info("Paymob void callback received; no order or stock change", { paymobTransactionId, paymobOrderId });
    return { body: { status: "Void acknowledged" }, status: 200 };
  }
  if (transaction.pending) return { body: { status: "Payment pending" }, status: 202 };
  if (transaction.success && transaction.is_auth === true && transaction.is_capture !== true) {
    return { body: { status: "Authorization acknowledged; awaiting capture" }, status: 202 };
  }
  if (!Number.isSafeInteger(transaction.amount_cents) || transaction.amount_cents < 0 ||
      transaction.amount_cents > 2_147_483_647 ||
      typeof transaction.currency !== "string" || !/^[A-Z]{3}$/.test(transaction.currency)) {
    return { body: { status: "Invalid Paymob amount or currency" }, status: 400 };
  }

  const cardSubType = typeof transaction.source_data?.sub_type === "string"
    ? transaction.source_data.sub_type.slice(0, 80) : undefined;
  const cardType = typeof transaction.source_data?.type === "string"
    ? transaction.source_data.type.slice(0, 80) : undefined;
  const lastFour = typeof transaction.source_data?.pan === "string"
    ? transaction.source_data.pan.match(/\d{4}$/)?.[0] : undefined;

  // Only the signed provider order ID is trusted. Never attach a payment using merchant_order_id.
  const outcome = await orderRepository.recordProviderPayment({
    paymobTransactionId,
    paymobOrderId,
    amountCents: transaction.amount_cents,
    currency: transaction.currency,
    status: transaction.success ? "SUCCESS" : "FAILED",
    ...(transaction.success ? {
      paymentMethod: cardSubType || cardType || "Card",
      cardSubType,
      maskedPan: lastFour ? `•••• ${lastFour}` : undefined,
    } : {}),
  });

  if (outcome === "MISMATCH") {
    return { body: { status: "Payment amount or currency does not match order" }, status: 400 };
  }
  if (outcome === "CONFLICT") {
    return { body: { status: "Paymob transaction is linked to a different provider order" }, status: 409 };
  }
  if (outcome === "UNKNOWN") {
    return { body: { status: "Order not found" }, status: 404 };
  }
  if (outcome === "RECORDED_FOR_REVIEW") {
    return { body: { status: "Payment recorded for manual review" }, status: 200 };
  }
  return { body: { status: outcome === "APPLIED" ? "success" : "Already processed" }, status: 200 };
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

function canCancelStaleOrder(order: {
  status: OrderStatus;
  reservationState: ReservationState;
  reservationExpiresAt: Date | null;
  createdAt: Date;
  payments: readonly unknown[];
}, now: number) {
  return order.status === "PENDING" &&
    order.createdAt.getTime() < now - DAY_IN_MS &&
    order.payments.length === 0 &&
    (order.reservationState === ReservationState.NONE ||
      (order.reservationState === ReservationState.HELD &&
        order.reservationExpiresAt !== null && order.reservationExpiresAt.getTime() <= now));
}

export async function getAdminOrders(query: AdminOrdersQuery) {
  await requireAdminPage();
  const { items, total } = await orderRepository.findAdminPage({
    ...query,
    pageSize: ADMIN_TABLE_PAGE_SIZE,
  });
  const now = Date.now();
  return adminTableResult(
    items.map((item) => ({ ...item, total: Number(item.total), canCancelStale: canCancelStaleOrder(item, now) })),
    total,
  );
}


export async function getAdminOrderById(id: string) {
  await requireAdminPage();
  const order = await orderRepository.findAdminById(id);
  return order && { ...order, canCancelStale: canCancelStaleOrder(order, Date.now()) };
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

export async function cancelAdminStaleOrders(input: unknown): Promise<ServiceResult<{ count: number }>> {
  const auth = await authorizeAdmin();
  if (!auth.authorized) return { success: false, errors: auth.errors };
  const parsed = cancelStaleOrdersSchema.safeParse(input);
  if (!parsed.success) return { success: false, errors: getValidationErrors(parsed.error) };
  const { id, count } = parsed.data;
  if (id && count !== 1) return { success: false, errors: { _form: ["Invalid order count."] } };
  const cutoff = new Date(parsed.data.cutoff);
  if (cutoff.getTime() > Date.now() - DAY_IN_MS) return { success: false, errors: { _form: ["Invalid cutoff. Refresh the page and try again."] } };
  const cancelled = await orderRepository.cancelStaleOrders(cutoff, count, id);
  if (!cancelled) return { success: false, errors: { _form: ["Eligible orders changed. Refresh and confirm the new count."] } };
  return { success: true, data: { count } };
}
