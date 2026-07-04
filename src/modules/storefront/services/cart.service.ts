import { cache } from "react";
import { db } from "@/modules/shared/db";
import type { CartItem } from "../types";

export interface GetCartResult {
  items: CartItem[];
  totalCount: number;
  subtotal: number;
}

export const getCart = cache(async function getCart(sessionId: string): Promise<GetCartResult> {
  const items = await db.cartItem.findMany({
    where: { sessionId },
    include: { product: true },
    orderBy: { createdAt: "desc" },
  });

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  return { items, totalCount, subtotal };
});

export async function addToCart(
  sessionId: string,
  productId: string,
  quantity: number
): Promise<CartItem> {
  // Verify product exists
  const product = await db.product.findUnique({ where: { id: productId } });
  if (!product) {
    throw new Error("Product not found");
  }

  // Upsert cart item
  const cartItem = await db.cartItem.upsert({
    where: {
      sessionId_productId: { sessionId, productId },
    },
    update: {
      quantity: { increment: quantity },
    },
    create: {
      sessionId,
      productId,
      quantity,
    },
    include: { product: true },
  });

  return cartItem;
}

export async function updateCartItem(id: string, quantity: number): Promise<CartItem | { deleted: boolean }> {
  if (quantity <= 0) {
    await db.cartItem.delete({ where: { id } });
    return { deleted: true };
  }

  const cartItem = await db.cartItem.update({
    where: { id },
    data: { quantity },
    include: { product: true },
  });

  return cartItem;
}

export async function removeCartItem(id: string): Promise<{ success: boolean }> {
  await db.cartItem.delete({ where: { id } });
  return { success: true };
}