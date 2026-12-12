"use client";

import { cn } from "@/lib/utils";
import ArrowRevealButton from "@/components/originkit/ui/arrow-reveal-button";
import { getFirstError } from "@/helpers/errors";

import { useActionState } from "react";
import { LoaderCircle, ShoppingCart } from "lucide-react";

import { Button } from "@/components/ui/button";
import { addToCartAction, CartActionState } from "@/app/actions/cart.actions";

type Props = {
  productId: string;
  productName: string;
  soldOut: boolean;
  compact?: boolean;
};

const initialState: CartActionState = {};

export function AddToCartButton({ productId, productName, soldOut, compact = false }: Props) {
  const [state, formAction, pending] = useActionState(addToCartAction, initialState);

  const errorMessage = getFirstError(state.errors);
  const isError = Boolean(state.errors);
  const displayMessage = errorMessage || state.message;

  return (
    <form action={formAction} className={cn("w-full space-y-2", compact && "mt-auto pt-2")}>
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="quantity" value={1} />

      <Button
        aria-busy={pending}
        type="submit"
        size="lg"
        className={cn("h-11 w-full", compact && "relative overflow-hidden px-2")}
        disabled={soldOut || pending}
        aria-label={soldOut ? "Sold out" : `Add ${productName} to cart`}
      >
        {pending ? (
          <LoaderCircle className="motion-safe:animate-spin" />
        ) : (
          !soldOut && !compact && <ShoppingCart />
        )}
        {soldOut ? (
          "Sold out"
        ) : pending ? (
          "Adding..."
        ) : compact ? (
          <ArrowRevealButton label="Add to cart" iconNode={<ShoppingCart />} />
        ) : (
          "Add to cart"
        )}
      </Button>

      {displayMessage && (
        <p
          role="status"
          className={cn("text-center text-sm", isError ? "text-destructive" : "text-success")}
        >
          {displayMessage}
        </p>
      )}
    </form>
  );
}
