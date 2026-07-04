import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/modules/shared/auth";
import { getAdminOrders } from "@/modules/admin/services/order.service";
import type { Role } from "@/modules/shared/rbac";

export async function GET(request: NextRequest) {
  const auth = await requireAuth(request, ["orders:view"]);
  if (auth.error) return auth.error;
  try {
    const { searchParams } = request.nextUrl;
    const result = await getAdminOrders({
      status: searchParams.get("status") ?? undefined,
      search: searchParams.get("search") ?? "",
      page: Math.max(1, parseInt(searchParams.get("page") ?? "1", 10)),
      limit: Math.max(1, Math.min(100, parseInt(searchParams.get("limit") ?? "20", 10))),
      sort: searchParams.get("sort") ?? "newest",
      viewerRole: auth.user.role as Role,
    });
    return NextResponse.json(result);
  } catch (error) {
    console.error("Orders list error:", error);
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}