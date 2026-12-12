import { createHash } from "node:crypto";
import {
  CHECKOUT_SHIPPING_COST,
  CHECKOUT_TAX_RATE,
} from "@/constants/checkout";
import type { CartLine } from "@/types/cart.type";

export function calculateCheckoutPricing(items: readonly CartLine[]) {
  // Database prices have two decimal places. Convert each unit price before
  // multiplying or summing so the order and payment use identical amounts.
  const lines = items.map((item) => {
    const unitPriceInCents = Math.round(item.product.price * 100);
    return {
      item,
      unitPriceInCents,
      subtotalInCents: unitPriceInCents * item.quantity,
    };
  });
  const subtotalInCents = lines.reduce(
    (sum, line) => sum + line.subtotalInCents,
    0,
  );
  const taxInCents = Math.round(subtotalInCents * CHECKOUT_TAX_RATE);
  const shippingInCents = Math.round(CHECKOUT_SHIPPING_COST * 100);
  const totalInCents = subtotalInCents + taxInCents + shippingInCents;

  return { lines, subtotalInCents, taxInCents, shippingInCents, totalInCents };
}

export type CheckoutPricing = ReturnType<typeof calculateCheckoutPricing>;

// This is a stale-summary check, not a source of prices or an authorization token.
export function getCheckoutPricingFingerprint(
  pricing: CheckoutPricing,
): string {
  const lines = pricing.lines
    .map(({ item, unitPriceInCents }) =>
      JSON.stringify([
        item.id,
        item.product.id,
        item.quantity,
        unitPriceInCents,
      ]),
    )
    .sort();

  return createHash("sha256")
    .update(
      JSON.stringify([lines, pricing.taxInCents, pricing.shippingInCents]),
    )
    .digest("hex");
}
