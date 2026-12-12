import { calculateCheckoutPricing, getCheckoutPricingFingerprint } from "@/helpers/checkoutPricing";
import { getValidationErrors } from "@/helpers/validation";
import { checkoutSchema } from "./checkout.validation";
import { getCart } from "../cart/cart.service";
import { CreateIntention } from "../payment/payment.service";
import { ServiceResult } from "@/types/ServiceResult";
import { User } from "better-auth";
import { cartRepository } from "@/repositories/cart.repository";
import { orderRepository } from "@/repositories/order.repository";
import { createOrder } from "../order/order.service";

export async function checkout(
  input: unknown,
  user: User,
  displayedPricingFingerprint: unknown,
): Promise<ServiceResult<{ client_secret: string }>> {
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

  const order = await createOrder(user, result.data, pricing);

  if (!order) {
    return {
      success: false,
      errors: {
        pricing: [
          "Your cart changed because a product is no longer available. Review your cart before continuing.",
        ],
      },
    };
  }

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

  const resultUrl = new URL("/checkout/result", process.env.NEXT_PUBLIC_APP_URL);
  resultUrl.searchParams.set("orderId", order.id);

  const res = await CreateIntention({
    amount: pricing.totalInCents,
    currency: "EGP",
    expiration: 3600,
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
    notification_url: `${process.env.NEXT_PUBLIC_APP_URL}/api/webhooks/paymob`,
  }).catch((error: unknown) => {
    console.error("Checkout payment session failed:", error);
    return null;
  });

  if (
    typeof res?.client_secret !== "string" || !res.client_secret.trim() ||
    !Number.isSafeInteger(res.intention_order_id) || res.intention_order_id <= 0
  ) {
    if (res) console.error("Paymob intention is missing a valid payment secret or order ID", { orderId: order.id });
    return {
      success: false,
      errors: {
        _form: [
          "Could not start payment. Your cart is unchanged. Please try again.",
        ],
      },
    };
  }

  try {
    const binding = await orderRepository.bindPaymobOrder(order.id, String(res.intention_order_id));
    if (binding.count !== 1) throw new Error("Order could not be bound to the Paymob intention");
  } catch (error) {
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

  // Keep items added or changed while the payment request was in flight.
  await cartRepository.removeCheckedOutItems(user.id, cart.items);

  return {
    success: true,
    data: {
      client_secret: res.client_secret,
    },
  };
}
