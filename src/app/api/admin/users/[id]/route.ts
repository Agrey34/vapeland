import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { requireAuth } from "@/modules/shared/auth";
import {
  getAdminUserById,
  updateUser,
  deleteUser,
} from "@/modules/admin/services/user.service";
import { logActionAsync, buildAuditContext } from "@/modules/admin/services/audit.service";
import { db } from "@/modules/shared/db";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(request, ["users:view"]);
  if (auth.error) return auth.error;
  try {
    const { id } = await params;
    const user = await getAdminUserById(id);
    return NextResponse.json({ user });
  } catch (error) {
    console.error("Get user error:", error);
    return NextResponse.json({ error: "Failed to fetch user" }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(request, ["users:edit"]);
  if (auth.error) return auth.error;
  const ctx = buildAuditContext(request, auth.user);
  try {
    const { id } = await params;
    const body = await request.json();
    const user = await updateUser(id, body, auth.user.id);

    // Invalidate user cache
    revalidateTag("users");

    logActionAsync({ ...ctx, action: "update", entity: "user", entityId: id, details: { name: user.name, role: user.role, active: user.active } });

    return NextResponse.json({ user });
  } catch (error) {
    console.error("Update user error:", error);
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(request, ["users:delete"]);
  if (auth.error) return auth.error;
  const ctx = buildAuditContext(request, auth.user);
  try {
    const { id } = await params;
    const existing = await db.user.findUnique({ where: { id }, select: { name: true, email: true } });
    await deleteUser(id, auth.user.id);

    // Invalidate user cache
    revalidateTag("users");

    logActionAsync({ ...ctx, action: "delete", entity: "user", entityId: id, details: { name: existing?.name, email: existing?.email } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete user error:", error);
    return NextResponse.json({ error: "Failed to delete user" }, { status: 500 });
  }
}