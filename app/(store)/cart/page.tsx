import { Card } from "@/components/ui/card";
import Link from "next/link";

import { Button } from "@/components/ui/button";

import { getCart } from "@/services/cart/cart.service";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { CartItemRow } from "@/components/cart/cartItem";
import { formatPrice } from "@/lib/format";

export default async function CartPage() {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?callbackUrl=${encodeURIComponent("/")}`);
  const cart = await getCart(user.id);

  if (cart.items.length === 0) {
    return (
      <div className="mx-auto w-[92%] py-10 md:py-16 flex max-w-3xl flex-col items-center gap-4 text-center">
        <h1 className="text-4xl font-semibold tracking-tighter text-balance [overflow-wrap:anywhere] sm:text-5xl lg:text-6xl">
          Your cart is empty
        </h1>
        <p className="text-muted-foreground">Looks like you haven&apos;t added anything yet.</p>
        <Button className="min-h-11" render={<Link href="/products" />} nativeButton={false}>
          Browse products
        </Button>
      </div>
    );
  }

  const hasUnavailable = cart.items.some((i) => i.product.stock <= 0);

  return (
    <div className="mx-auto w-[92%] py-10 md:py-16 max-w-6xl">
      <h1 className="text-4xl font-semibold tracking-tighter text-balance [overflow-wrap:anywhere] sm:text-5xl lg:text-6xl mb-6">
        Your cart{" "}
        <span className="text-lg font-normal text-muted-foreground">
          ({cart.itemCount} {cart.itemCount === 1 ? "item" : "items"})
        </span>
      </h1>

      <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
        <ul className="divide-y border-y">
          {cart.items.map((item) => (
            <CartItemRow key={item.id} item={item} />
          ))}
        </ul>

        <aside className="h-fit lg:sticky lg:top-24">
          <Card className="p-6">
            <h2 className="font-medium">Order summary</h2>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-semibold tabular-nums">{formatPrice(cart.subtotal)}</span>
            </div>
            <p className="text-xs text-muted-foreground">Shipping is calculated at checkout.</p>

            {hasUnavailable ? (
              <Button className="min-h-11 h-auto w-full whitespace-normal" disabled>
                Remove sold-out items to checkout
              </Button>
            ) : (
              <Button
                className="min-h-11 h-auto w-full whitespace-normal"
                render={<Link href="/checkout" />}
                nativeButton={false}
              >
                Checkout
              </Button>
            )}
          </Card>
        </aside>
      </div>
    </div>
  );
}
