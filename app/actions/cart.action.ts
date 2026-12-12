"use server";

import type { ValidationErrors } from "@/types/ServiceResult";

import { getCurrentUser } from "@/lib/session";
import {
  addToCart,
  removeCartItem,
  updateCartItemQuantity,
} from "@/services/cart/cart.service";
import type {
  RemoveCartItemInput,
  UpdateCartItemInput,
} from "@/services/cart/cart.validation";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export type CartActionState = {
  errors?: ValidationErrors;
  success?: boolean;
  message?: string;
};

function refreshCart() {
  revalidatePath("/cart");
  revalidatePath("/", "layout");
}

export async function addToCartAction(
  _prevState: CartActionState,
  formData: FormData,
): Promise<CartActionState> {
  let user: Awaited<ReturnType<typeof getCurrentUser>>;
  try {
    user = await getCurrentUser();
  } catch (error) {
    console.error("Unable to load cart session:", error);
    return {
      errors: { _form: ["Unable to access your cart. Please try again."] },
    };
  }

  if (!user) redirect("/login?callbackUrl=/cart");

  const raw = Object.fromEntries(formData);
  try {
    const result = await addToCart(user.id, raw);
    if (!result.success) return { errors: result.errors };

    refreshCart();
    return {
      success: true,
      message: result.data?.capped
        ? `Added. Only ${result.data.quantity} available, so that's your max.`
        : "Added to cart.",
    };
  } catch (error) {
    console.error("Add to cart failed:", error);
    return {
      errors: { _form: ["Unable to add to cart. Refresh to check your cart."] },
    };
  }
}

export async function updateCartItemAction(
  input: UpdateCartItemInput,
): Promise<CartActionState> {
  let user: Awaited<ReturnType<typeof getCurrentUser>>;
  try {
    user = await getCurrentUser();
  } catch (error) {
    console.error("Unable to load cart session:", error);
    return {
      errors: { _form: ["Unable to access your cart. Please try again."] },
    };
  }

  if (!user) {
    return { errors: { auth: ["Please log in."] } };
  }

  try {
    const result = await updateCartItemQuantity(user.id, input);
    if (!result.success) return { errors: result.errors };

    refreshCart();
    return {
      success: true,
      message: result.data?.capped
        ? `Only ${result.data.quantity} available.`
        : undefined,
    };
  } catch (error) {
    console.error("Update cart failed:", error);
    return {
      errors: { _form: ["Unable to update cart. Refresh to check your cart."] },
    };
  }
}

export async function removeCartItemAction(
  input: RemoveCartItemInput,
): Promise<CartActionState> {
  let user: Awaited<ReturnType<typeof getCurrentUser>>;
  try {
    user = await getCurrentUser();
  } catch (error) {
    console.error("Unable to load cart session:", error);
    return {
      errors: { _form: ["Unable to access your cart. Please try again."] },
    };
  }

  if (!user) {
    return { errors: { auth: ["Please log in."] } };
  }

  try {
    const result = await removeCartItem(user.id, input);
    if (!result.success) return { errors: result.errors };

    refreshCart();
    return { success: true };
  } catch (error) {
    console.error("Remove cart item failed:", error);
    return {
      errors: { _form: ["Unable to remove item. Refresh to check your cart."] },
    };
  }
}
