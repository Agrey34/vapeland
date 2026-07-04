import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/modules/shared/auth";
import { getAuditLogs } from "@/modules/admin/services/audit.service";

export async function GET(request: NextRequest) {
  const auth = await requireAuth(request, ["audit_logs:view"]);
  if (auth.error) return auth.error;

  try {
    const { searchParams } = request.nextUrl;
    const result = await getAuditLogs({
      entity: searchParams.get("entity") ?? undefined,
      action: searchParams.get("action") ?? undefined,
      userId: searchParams.get("userId") ?? undefined,
      page: Math.max(1, parseInt(searchParams.get("page") ?? "1", 10)),
      limit: Math.max(1, Math.min(100, parseInt(searchParams.get("limit") ?? "20", 10))),
      search: searchParams.get("search") ?? undefined,
    });
    return NextResponse.json(result);
  } catch (error) {
    console.error("Audit logs error:", error);
    return NextResponse.json({ error: "Failed to fetch audit logs" }, { status: 500 });
  }
}