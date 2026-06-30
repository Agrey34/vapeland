import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sessionId, shippingAddress, paymentMethod } = body;

    if (!sessionId || !shippingAddress || !paymentMethod) {
      return NextResponse.json(
        { error: "sessionId, shippingAddress, and paymentMethod are required" },
        { status: 400 }
      );
    }

    // Get cart items
    const cartItems = await db.cartItem.findMany({
      where: { sessionId },
      include: { product: true },
    });

    if (cartItems.length === 0) {
      return NextResponse.json(
        { error: "Cart is empty" },
        { status: 400 }
      );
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

    // Create order
    const order = await db.order.create({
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

    // Clear cart
    await db.cartItem.deleteMany({ where: { sessionId } });

    return NextResponse.json(order);
  } catch (error) {
    console.error("Checkout error:", error);
    return NextResponse.json(
      { error: "Failed to process checkout" },
      { status: 500 }
    );
  }
}