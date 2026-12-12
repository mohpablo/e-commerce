import { randomUUID } from "node:crypto";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { calculateCheckoutPricing, getCheckoutPricingFingerprint } from "@/helpers/checkoutPricing";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { getCart } from "@/services/cart/cart.service";
import CheckoutForm from "@/components/checkout/checkoutForm";
import DeliveryMethodCard from "@/components/checkout/deliveryMethodCard";
import OrderSummary from "@/components/checkout/orderSummary";

export default async function CheckoutPage() {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?callbackUrl=${encodeURIComponent("/checkout")}`);

  const cart = await getCart(user.id);
  if (cart.items.length === 0) {
    redirect("/cart");
  }

  const pricing = calculateCheckoutPricing(cart.items);

  return (
    <div className="min-h-screen text-foreground">
      <div className="mx-auto w-[92%] py-10 md:py-16 max-w-6xl">
        <header className="mb-6 border-b pb-5">
          <Link
            href="/cart"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden="true" /> Back to cart
          </Link>
          <h1 className="text-4xl font-semibold tracking-tighter text-balance [overflow-wrap:anywhere] sm:text-5xl lg:text-6xl mt-3">
            Checkout
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Enter your delivery details and review your order before payment.
          </p>
        </header>
        <CheckoutForm
          requestKey={randomUUID()}
          pricingFingerprint={getCheckoutPricingFingerprint(pricing)}
          delivery={<DeliveryMethodCard shippingInCents={pricing.shippingInCents} />}
          summary={<OrderSummary itemCount={cart.itemCount} pricing={pricing} />}
        />
      </div>
    </div>
  );
}
