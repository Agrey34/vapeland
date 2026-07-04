import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/modules/shared/auth";
import { getDashboardStats } from "@/modules/admin/services/stats.service";

export async function GET(request: NextRequest) {
  const auth = await requireAuth(request, ["dashboard:view"]);
  if (auth.error) return auth.error;
  try {
    const stats = await getDashboardStats();
    return NextResponse.json({ stats });
  } catch (error) {
    console.error("Stats error:", error);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}