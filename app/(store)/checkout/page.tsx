import { CHECKOUT_SHIPPING_COST, CHECKOUT_TAX_RATE } from "@/constants/checkout";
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

  const subtotal = cart.subtotal;
  const tax = Number((subtotal * CHECKOUT_TAX_RATE).toFixed(2));
  const shipping = CHECKOUT_SHIPPING_COST;
  const total = subtotal + tax + shipping;

  return (
    <main className="min-h-screen text-foreground transition-colors">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid items-start gap-8 lg:grid-cols-[1.4fr_1fr] lg:gap-10">
          <div className="space-y-6">
            <CheckoutForm />
            <DeliveryMethodCard />
          </div>

          <OrderSummary
            cart={cart}
            subtotal={subtotal}
            tax={tax}
            total={total}
          />
        </div>
      </div>
    </main>
  );
}
