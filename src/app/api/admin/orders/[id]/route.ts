import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { requireAuth } from "@/modules/shared/auth";
import {
  getAdminOrderById,
  updateOrderStatus,
} from "@/modules/admin/services/order.service";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(request, ["orders:view"]);
  if (auth.error) return auth.error;
  try {
    const { id } = await params;
    const order = await getAdminOrderById(id);
    return NextResponse.json({ order });
  } catch (error) {
    console.error("Get order error:", error);
    return NextResponse.json({ error: "Failed to fetch order" }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(request, ["orders:edit"]);
  if (auth.error) return auth.error;
  try {
    const { id } = await params;
    const body = await request.json();
    const order = await updateOrderStatus(id, body);

    // Invalidate order and stats caches
    revalidateTag("orders");
    revalidateTag("stats");

    return NextResponse.json({ order });
  } catch (error) {
    console.error("Update order error:", error);
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
  }
}