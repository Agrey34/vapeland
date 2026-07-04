import { db } from "@/modules/shared/db";
import type { Order, ShippingAddress } from "../types";

export async function processCheckout(
  sessionId: string,
  shippingAddress: ShippingAddress,
  paymentMethod: string
): Promise<Order> {
  // Wrap order creation and cart clearing in a single transaction
  // to prevent data loss if either operation fails mid-way.
  return db.$transaction(async (tx) => {
    // Get cart items within the transaction
    const cartItems = await tx.cartItem.findMany({
      where: { sessionId },
      include: { product: true },
    });

    if (cartItems.length === 0) {
      throw new Error("Cart is empty");
    }

    // Calculate totals
    const subtotal = cartItems.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );
    const shipping = subtotal >= 50 ? 0 : 9.99;
    const tax = subtotal * 0.08;
    const total = subtotal + shipping + tax;

    // Generate unique order number
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.floor(1000 + Math.random() * 9000).toString();
    const orderNumber = `ZS-${timestamp}${random}`;

    // Create order with nested order items
    const order = await tx.order.create({
      data: {
        orderNumber,
        sessionId,
        status: "pending",
        subtotal,
        shipping,
        tax,
        total,
        shippingAddress: JSON.stringify(shippingAddress),
        paymentMethod,
        paymentStatus: "pending",
        items: {
          create: cartItems.map((item) => ({
            productId: item.productId,
            productName: item.product.name,
            productImage: (() => { try { const imgs = JSON.parse(item.product.images || "[]"); return imgs[0] || ""; } catch { return ""; } })(),
            price: item.product.price,
            quantity: item.quantity,
          })),
        },
      },
      include: { items: true },
    });

    // Clear cart — runs in the same transaction so it rolls back if this fails
    await tx.cartItem.deleteMany({ where: { sessionId } });

    return order;
  }, {
    maxWait: 5000,
    timeout: 15000,
  });
}