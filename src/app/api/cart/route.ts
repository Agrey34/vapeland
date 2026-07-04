import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { getCart, addToCart } from "@/modules/storefront/services/cart.service";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get("sessionId");

    if (!sessionId) {
      return NextResponse.json(
        { error: "sessionId is required" },
        { status: 400 }
      );
    }

    const cart = await getCart(sessionId);
    return NextResponse.json(cart);
  } catch (error) {
    console.error("Cart fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch cart" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sessionId, productId, quantity = 1 } = body;

    if (!sessionId || !productId) {
      return NextResponse.json(
        { error: "sessionId and productId are required" },
        { status: 400 }
      );
    }

    const cartItem = await addToCart(sessionId, productId, quantity);

    // Invalidate product cache (stock display may need update)
    revalidateTag("products");

    return NextResponse.json(cartItem);
  } catch (error) {
    console.error("Cart add error:", error);
    return NextResponse.json(
      { error: "Failed to add to cart" },
      { status: 500 }
    );
  }
}