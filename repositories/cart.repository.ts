import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/lib/generated/prisma/client";
import { ReservationState } from "@/lib/generated/prisma/enums";
import { activeProduct } from "@/constants/product";

export const cartRepository = {
  async withTransaction<T>(operation: (tx: Prisma.TransactionClient) => Promise<T>) {
    return prisma.$transaction(operation);
  },

  async findActiveProductForUpdate(productId: string, tx: Prisma.TransactionClient) {
    const products = await tx.$queryRaw<Array<{ id: string; stock: number }>>`
      SELECT "id", "stock" FROM "Product"
      WHERE "id" = ${productId} AND "archivedAt" IS NULL FOR UPDATE
    `;
    return products[0] ?? null;
  },

  async lockUser(userId: string, tx: Prisma.TransactionClient) {
    await tx.$queryRaw`SELECT "id" FROM "user" WHERE "id" = ${userId} FOR UPDATE`;
  },

  async findOrCreateByUserId(userId: string, tx: Prisma.TransactionClient) {
    return tx.cart.upsert({
      where: { userId },
      create: { userId },
      update: {},
    });
  },

  async lockCart(cartId: string, tx: Prisma.TransactionClient) {
    await tx.$queryRaw`SELECT "id" FROM "Cart" WHERE "id" = ${cartId} FOR UPDATE`;
  },

  async findByUserId(userId: string, tx: Prisma.TransactionClient = prisma) {
    return tx.cart.findUnique({
      where: { userId },
      include: {
        items: {
          where: { product: activeProduct },
          orderBy: { createdAt: "asc" },
          include: {
            product: {
              select: {
                id: true,
                name: true,
                slug: true,
                price: true,
                stock: true,
                description: true,
                images: {
                  orderBy: { position: "asc" },
                  take: 1,
                  select: { key: true, alt: true },
                },
              },
            },
          },
        },
      },
    });
  },

  async countItems(userId: string) {
    const result = await prisma.cartItem.aggregate({
      where: { cart: { userId }, product: activeProduct },
      _sum: { quantity: true },
    });
    return result._sum.quantity ?? 0;
  },

  async findItem(cartId: string, productId: string, tx: Prisma.TransactionClient) {
    const items = await tx.$queryRaw<Array<{ id: string; quantity: number }>>`
      SELECT "id", "quantity" FROM "CartItem"
      WHERE "cartId" = ${cartId} AND "productId" = ${productId} FOR UPDATE
    `;
    return items[0] ?? null;
  },

  async findItemForUser(userId: string, cartItemId: string, tx: Prisma.TransactionClient) {
    return tx.cartItem.findFirst({
      where: { id: cartItemId, cart: { userId }, product: activeProduct },
      include: { product: { select: { stock: true } } },
    });
  },

  async setItemQuantity(cartId: string, productId: string, quantity: number, tx: Prisma.TransactionClient) {
    return tx.cartItem.upsert({
      where: { cartId_productId: { cartId, productId } },
      create: { cartId, productId, quantity },
      update: { quantity },
    });
  },

  async heldCheckoutQuantity(tx: Prisma.TransactionClient, userId: string, cartItemId: string) {
    const line = await tx.orderItem.findFirst({
      where: { checkoutCartItemId: cartItemId, order: { userId, reservationState: ReservationState.HELD } },
      select: { id: true, checkoutQuantity: true },
    });
    return line;
  },

  async updateItemQuantity(tx: Prisma.TransactionClient, userId: string, cartItemId: string, quantity: number) {
    return tx.cartItem.updateMany({
      where: { id: cartItemId, cart: { userId } },
      data: { quantity },
    });
  },

  async reduceCheckoutQuantity(tx: Prisma.TransactionClient, id: string, quantity: number) {
    return tx.orderItem.update({ where: { id }, data: { checkoutQuantity: quantity } });
  },

  async deleteItem(tx: Prisma.TransactionClient, userId: string, cartItemId: string) {
    return tx.cartItem.deleteMany({
      where: { id: cartItemId, cart: { userId } },
    });
  },

  async removePurchasedItems(tx: Prisma.TransactionClient, userId: string, orderId: string) {
    const lines = await tx.orderItem.findMany({
      where: { orderId, checkoutCartItemId: { not: null }, checkoutQuantity: { gt: 0 } },
      select: { checkoutCartItemId: true, checkoutQuantity: true },
    });
    for (const { checkoutCartItemId: id, checkoutQuantity } of lines) {
      if (!id) continue;
      const where = { id, cart: { userId } };
      await tx.cartItem.deleteMany({ where: { ...where, quantity: { lte: checkoutQuantity } } });
      await tx.cartItem.updateMany({
        where: { ...where, quantity: { gt: checkoutQuantity } },
        data: { quantity: { decrement: checkoutQuantity } },
      });
    }
  },
};
