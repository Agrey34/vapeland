import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { requireAuth } from "@/modules/shared/auth";
import {
  getAdminUsers,
  createUser,
} from "@/modules/admin/services/user.service";
import { logActionAsync, buildAuditContext } from "@/modules/admin/services/audit.service";

export async function GET(request: NextRequest) {
  const auth = await requireAuth(request, ["users:view"]);
  if (auth.error) return auth.error;
  try {
    const { searchParams } = request.nextUrl;
    const result = await getAdminUsers({
      page: Math.max(1, parseInt(searchParams.get("page") ?? "1", 10)),
      limit: Math.max(1, Math.min(100, parseInt(searchParams.get("limit") ?? "20", 10))),
    });
    return NextResponse.json(result);
  } catch (error) {
    console.error("Users list error:", error);
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAuth(request, ["users:create"]);
  if (auth.error) return auth.error;
  const ctx = buildAuditContext(request, auth.user);
  try {
    const body = await request.json();
    const user = await createUser(body);

    // Invalidate user cache
    revalidateTag("users");

    logActionAsync({ ...ctx, action: "create", entity: "user", entityId: user.id, details: { name: user.name, email: user.email, role: user.role } });

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    console.error("Create user error:", error);
    return NextResponse.json({ error: "Failed to create user" }, { status: 500 });
  }
}