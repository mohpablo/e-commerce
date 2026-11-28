import { orderRepository } from "@/repositories/order.repository";
import { User } from "better-auth";
import { CheckoutInput } from "../checkout/checkout.validation";
import { CartData } from "@/types/cart.type";
import { PaymobTransactionObject } from "@/types/payment.type";

export async function createOrder(
  user: User,
  checkoutData: CheckoutInput,
  cart: CartData,
  tax: number,
  shipping: number,
  total: number,
) {
  return await orderRepository.create({
    userId: user.id,
    status: "PENDING",
    subtotal: cart.subtotal,
    shippingCost: shipping,
    total: total,
    shippingName: user.name || "Customer",
    shippingEmail: user.email,
    shippingPhone: checkoutData.phone,
    shippingAddress: checkoutData.address,
    shippingCity: checkoutData.city,
    items: {
      create: cart.items.map((item) => ({
        productId: item.product.id,
        productName: item.product.name,
        unitPrice: item.product.price,
        quantity: item.quantity,
        subtotal: item.product.price * item.quantity,
      })),
    },
  });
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

  if (isSuccess) {
    await orderRepository.updateStatusAndCreatePayment(order.id, "PROCESSING", {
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
    await orderRepository.updateStatusAndCreatePayment(order.id, "CANCELLED", {
      paymobTransactionId,
      paymobOrderId,
      amountCents,
      currency: transaction.currency || "EGP",
      status: "FAILED",
    });
  }

  return { body: { status: "success" }, status: 200 };
}
