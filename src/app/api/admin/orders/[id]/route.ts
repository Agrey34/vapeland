import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { requireAuth } from "@/modules/shared/auth";
import {
  getAdminOrderById,
  updateOrderStatus,
} from "@/modules/admin/services/order.service";
import { logActionAsync, buildAuditContext } from "@/modules/admin/services/audit.service";
import { db } from "@/modules/shared/db";
import type { Role } from "@/modules/shared/rbac";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(request, ["orders:view"]);
  if (auth.error) return auth.error;
  try {
    const { id } = await params;
    const order = await getAdminOrderById(id, auth.user.role as Role);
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
  const ctx = buildAuditContext(request, auth.user);
  try {
    const { id } = await params;
    const body = await request.json();

    // Fetch existing order to capture old status values
    const existing = await db.order.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }
    const oldStatus = existing.status;
    const oldPaymentStatus = existing.paymentStatus;

    const order = await updateOrderStatus(id, body);

    // Invalidate order and stats caches
    revalidateTag("orders");
    revalidateTag("stats");

    logActionAsync({ ...ctx, action: "status_change", entity: "order", entityId: id, details: { orderNumber: order.orderNumber, oldStatus, newStatus: body.status, oldPaymentStatus, newPaymentStatus: body.paymentStatus } });

    return NextResponse.json({ order });
  } catch (error) {
    console.error("Update order error:", error);
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
  }
}