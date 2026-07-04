import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { updateCartItem, removeCartItem } from "@/modules/storefront/services/cart.service";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { quantity } = body;

    if (quantity === undefined || quantity === null) {
      return NextResponse.json(
        { error: "quantity is required" },
        { status: 400 }
      );
    }

    const result = await updateCartItem(id, quantity);

    // Invalidate product cache (stock display may need update)
    revalidateTag("products");

    return NextResponse.json(result);
  } catch (error) {
    console.error("Cart update error:", error);
    return NextResponse.json(
      { error: "Failed to update cart item" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const result = await removeCartItem(id);

    // Invalidate product cache (stock display may need update)
    revalidateTag("products");

    return NextResponse.json(result);
  } catch (error) {
    console.error("Cart delete error:", error);
    return NextResponse.json(
      { error: "Failed to remove cart item" },
      { status: 500 }
    );
  }
}