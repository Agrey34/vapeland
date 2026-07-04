import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { processCheckout } from "@/modules/storefront/services/checkout.service";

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

    const order = await processCheckout(sessionId, shippingAddress, paymentMethod);

    // Invalidate caches — products (stock changed), orders (new order created), stats
    revalidateTag("products");
    revalidateTag("orders");
    revalidateTag("stats");

    return NextResponse.json(order);
  } catch (error) {
    console.error("Checkout error:", error);
    return NextResponse.json(
      { error: "Failed to process checkout" },
      { status: 500 }
    );
  }
}