import { createHash } from "node:crypto";
import { checkoutSessionKey, openCheckoutSession, sealCheckoutSession } from "@/helpers/checkoutSession";
import { OrderClosureReason, ReservationState } from "@/lib/generated/prisma/enums";
import {
  PAYMOB_INTENTION_LIFETIME_SECONDS,
  PAYMOB_INTENTION_TIMEOUT_MS,
  reservationDeadline,
} from "@/constants/reservation";
import { calculateCheckoutPricing, getCheckoutPricingFingerprint } from "@/helpers/checkoutPricing";
import { getValidationErrors } from "@/helpers/validation";
import { checkoutSchema } from "./checkout.validation";
import { getCart } from "../cart/cart.service";
import { CreateIntention } from "../payment/payment.service";
import { ServiceResult } from "@/types/ServiceResult";
import { User } from "better-auth";
import { orderRepository } from "@/repositories/order.repository";
import { createOrder } from "../order/order.service";

type CheckoutDestination = { kind: "paymob"; clientSecret: string } | { kind: "result"; orderId: string };
type AttemptOrder = NonNullable<Awaited<ReturnType<typeof orderRepository.findCheckoutAttempt>>>["order"];

function resumeCheckout(order: AttemptOrder): ServiceResult<CheckoutDestination> {
  if (order.status !== "PENDING" || order.reservationState !== ReservationState.HELD) {
    return { success: true, data: { kind: "result", orderId: order.id } };
  }
  if (order.checkoutSecret && order.checkoutSessionUntil && order.checkoutSessionUntil.getTime() > Date.now()) {
    return {
      success: true,
      data: { kind: "paymob", clientSecret: openCheckoutSession(order.id, order.checkoutSecret, checkoutSessionKey()) },
    };
  }
  if (order.paymobOrderId || (order.reservationExpiresAt && order.reservationExpiresAt.getTime() <= Date.now())) {
    return { success: true, data: { kind: "result", orderId: order.id } };
  }
  return { success: false, errors: { _form: ["This checkout is starting. Wait a moment and submit again to resume it."] } };
}

export async function checkout(
  input: unknown,
  user: User,
  displayedPricingFingerprint: unknown,
  requestKey: unknown,
): Promise<ServiceResult<CheckoutDestination>> {
  if (typeof requestKey !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(requestKey)) {
    return { success: false, errors: { _form: ["Reload checkout before submitting again."] } };
  }

  const priorAttempt = await orderRepository.findCheckoutAttempt(user.id, requestKey);
  if (priorAttempt) return resumeCheckout(priorAttempt.order);

  const result = checkoutSchema.safeParse(input);

  if (!result.success) {
    return {
      success: false,
      errors: getValidationErrors(result.error),
    };
  }

  const cart = await getCart(user.id);

  if (cart.items.length === 0) {
    return {
      success: false,
      errors: {
        _form: ["Your cart is empty."],
      },
    };
  }

  const pricing = calculateCheckoutPricing(cart.items);

  if (displayedPricingFingerprint !== getCheckoutPricingFingerprint(pricing)) {
    return {
      success: false,
      errors: { pricing: ["Your cart or prices changed. Review the updated total before continuing."] },
    };
  }

  const appUrl = new URL("/", process.env.NEXT_PUBLIC_APP_URL);
  const sessionKey = checkoutSessionKey();
  const fingerprint = createHash("sha256").update(JSON.stringify([displayedPricingFingerprint, result.data])).digest("hex");
  await orderRepository.releaseExpiredReservations(cart.items.map((item) => item.product.id));
  const attempt = await createOrder(user, result.data, pricing, reservationDeadline(PAYMOB_INTENTION_TIMEOUT_MS), { requestKey, fingerprint });

  if (!attempt) {
    return {
      success: false,
      errors: {
        pricing: [
          "Stock or prices changed. Review your cart before continuing.",
        ],
      },
    };
  }

  const { order } = attempt;
  if (!attempt.createIntention) return resumeCheckout(order);

  const paymobItems = [
    ...pricing.lines.map(({ item, unitPriceInCents }) => ({
      name: item.product.name,
      amount: unitPriceInCents,
      description: item.product.description ?? undefined,
      quantity: item.quantity,
    })),
    ...(pricing.taxInCents > 0
      ? [
          {
            name: "Estimated Tax",
            amount: pricing.taxInCents,
            description: "Tax",
            quantity: 1,
          },
        ]
      : []),
    ...(pricing.shippingInCents > 0
      ? [{ name: "Shipping", amount: pricing.shippingInCents, quantity: 1 }]
      : []),
  ];

  const resultUrl = new URL("/checkout/result", appUrl);
  resultUrl.searchParams.set("orderId", order.id);

  const checkoutSessionUntil = new Date(Date.now() + PAYMOB_INTENTION_LIFETIME_SECONDS * 1000);
  const res = await CreateIntention({
    amount: pricing.totalInCents,
    currency: "EGP",
    expiration: PAYMOB_INTENTION_LIFETIME_SECONDS,
    special_reference: order.id,
    billing_data: {
      email: user.email,
      first_name: user.name?.split(" ")[0] || "Customer",
      last_name: user.name?.split(" ").slice(1).join(" ") || "Customer",
      phone_number: result.data.phone,
      city: result.data.city,
      country: "EGY",
    },
    items: paymobItems,
    redirection_url: resultUrl.toString(),
    notification_url: new URL("/api/webhooks/paymob", appUrl).toString(),
  }).catch((error: unknown) => {
    console.error("Checkout payment session failed:", error);
    return null;
  });

  if (
    typeof res?.client_secret !== "string" || !res.client_secret.trim() ||
    !Number.isSafeInteger(res.intention_order_id) || res.intention_order_id <= 0
  ) {
    if (res) console.error("Paymob intention is missing a valid payment secret or order ID", { orderId: order.id });
    await orderRepository.cancelHeldOrder(order.id, OrderClosureReason.INTENTION_FAILED);
    return {
      success: false,
      errors: {
        _form: [
          "Could not start payment. Your cart is unchanged. Return to your cart to start a new checkout.",
        ],
      },
    };
  }

  try {
    const binding = await orderRepository.bindPaymobOrder(order.id, String(res.intention_order_id), reservationDeadline(), {
      checkoutSecret: sealCheckoutSession(order.id, res.client_secret, sessionKey),
      checkoutSessionUntil,
    });
    if (binding.settled) return { success: true, data: { kind: "result", orderId: order.id } };
    if (!binding.count) {
      await orderRepository.bindClosedCheckout(order.id, String(res.intention_order_id));
      const current = await orderRepository.findCheckoutAttempt(user.id, requestKey);
      if (!current) throw new Error("Checkout attempt is no longer available");
      return resumeCheckout(current.order);
    }
  } catch (error) {
    await orderRepository.cancelHeldOrder(order.id, OrderClosureReason.INTENTION_FAILED);
    console.error("Could not bind Paymob intention to order", {
      orderId: order.id,
      paymobOrderId: String(res.intention_order_id),
      error,
    });
    return {
      success: false,
      errors: { _form: ["Could not start payment. Your cart is unchanged. Please try again."] },
    };
  }

  return { success: true, data: { kind: "paymob", clientSecret: res.client_secret } };
}
