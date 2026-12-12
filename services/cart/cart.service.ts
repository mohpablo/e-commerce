import { cartRepository } from "@/repositories/cart.repository";
import { ServiceResult } from "@/types/ServiceResult";
import {
  addToCartSchema,
  updateCartItemSchema,
  removeCartItemSchema,
} from "./cart.validation";
import { getObjectUrl } from "@/lib/storage";
import { getValidationErrors } from "@/helpers/validation";

type CartMutationData = {
  quantity: number;
  capped: boolean;
};

export async function addToCart(
  userId: string,
  rawInput: unknown,
): Promise<ServiceResult<CartMutationData>> {
  const parsed = addToCartSchema.safeParse(rawInput);

  if (!parsed.success) {
    return {
      success: false,
      errors: getValidationErrors(parsed.error),
    };
  }

  const { productId, quantity } = parsed.data;

  return cartRepository.withTransaction(async (tx): Promise<ServiceResult<CartMutationData>> => {
    await cartRepository.lockUser(userId, tx);
    const product = await cartRepository.findActiveProductForUpdate(productId, tx);
    if (!product) {
      return { success: false, errors: { productId: ["Product not found."] } };
    }
    if (product.stock <= 0) {
      return { success: false, errors: { quantity: ["This product is sold out."] } };
    }

    const cart = await cartRepository.findOrCreateByUserId(userId, tx);
    await cartRepository.lockCart(cart.id, tx);
    const existing = await cartRepository.findItem(cart.id, productId, tx);
    const desired = (existing?.quantity ?? 0) + quantity;
    const finalQuantity = Math.min(desired, product.stock);
    await cartRepository.setItemQuantity(cart.id, productId, finalQuantity, tx);
    return { success: true, data: { quantity: finalQuantity, capped: finalQuantity < desired } };
  });
}

export async function updateCartItemQuantity(
  userId: string,
  rawInput: unknown,
): Promise<ServiceResult<CartMutationData>> {
  const parsed = updateCartItemSchema.safeParse(rawInput);

  if (!parsed.success) {
    return {
      success: false,
      errors: getValidationErrors(parsed.error),
    };
  }

  const { cartItemId, quantity } = parsed.data;

  const item = await cartRepository.findItemForUser(userId, cartItemId);

  if (!item) {
    return {
      success: false,
      errors: { cartItemId: ["Cart item not found."] },
    };
  }

  if (item.product.stock <= 0) {
    return {
      success: false,
      errors: { quantity: ["This product is sold out."] },
    };
  }

  const finalQuantity = Math.min(quantity, item.product.stock);

  const updated = await cartRepository.updateItemQuantity(userId, cartItemId, finalQuantity);
  if (!updated.count) return { success: false, errors: { cartItemId: ["Cart item not found."] } };

  return {
    success: true,
    data: {
      quantity: finalQuantity,
      capped: finalQuantity < quantity,
    },
  };
}

export async function removeCartItem(
  userId: string,
  rawInput: unknown,
): Promise<ServiceResult> {
  const parsed = removeCartItemSchema.safeParse(rawInput);

  if (!parsed.success) {
    return {
      success: false,
      errors: getValidationErrors(parsed.error),
    };
  }

  const { cartItemId } = parsed.data;

  const { count } = await cartRepository.deleteItem(userId, cartItemId);

  if (count === 0) {
    return {
      success: false,
      errors: { cartItemId: ["Cart item not found."] },
    };
  }

  return { success: true };
}

export async function getCartCount(userId: string) {
  return cartRepository.countItems(userId);
}

export async function getCart(userId: string) {
  const cart = await cartRepository.findByUserId(userId);

  const items = await Promise.all(
    (cart?.items ?? []).map(async (item) => {
      const price = item.product.price.toNumber();
      const firstImage = item.product.images[0];

      return {
        id: item.id,
        quantity: item.quantity,
        lineTotal: price * item.quantity,
        product: {
          id: item.product.id,
          name: item.product.name,
          slug: item.product.slug,
          price,
          stock: item.product.stock,
          description: item.product.description,
          image: firstImage
            ? { url: await getObjectUrl(firstImage.key), alt: firstImage.alt }
            : null,
        },
      };
    }),
  );

  return {
    items,
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: items.reduce((sum, item) => sum + item.lineTotal, 0),
  };
}
