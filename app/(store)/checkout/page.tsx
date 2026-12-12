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
  if (!user)
    redirect(`/login?callbackUrl=${encodeURIComponent("/checkout")}`);

  const cart = await getCart(user.id);
  if (!cart || cart.items.length === 0) {
    redirect("/cart");
  }

  const pricing = calculateCheckoutPricing(cart.items);

  return (
    <main className="min-h-screen text-foreground transition-colors">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <header className="mb-6 border-b pb-5">
          <Link href="/cart" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-4" aria-hidden="true" /> Back to cart
          </Link>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Checkout</h1>
          <p className="mt-1 text-sm text-muted-foreground">Enter your delivery details and review your order before payment.</p>
        </header>
        <CheckoutForm
          pricingFingerprint={getCheckoutPricingFingerprint(pricing)}
          delivery={<DeliveryMethodCard shippingInCents={pricing.shippingInCents} />}
          summary={<OrderSummary itemCount={cart.itemCount} pricing={pricing} />}
        />
      </div>
    </main>
  );
}
