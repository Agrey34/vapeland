import { NextRequest, NextResponse } from "next/server";
import { db } from "@/modules/shared/db";
import { requireAuth } from "@/modules/shared/auth";
import { logActionAsync } from "@/modules/admin/services/audit.service";

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth(request);
    if (auth.error) return auth.error;

    logActionAsync({
      userId: auth.user.id,
      userName: auth.user.name,
      userRole: auth.user.role,
      action: "logout",
      entity: "auth",
      entityId: auth.user.id,
      ipAddress: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || null,
      userAgent: request.headers.get("user-agent") || null,
    });

    await db.user.update({
      where: { id: auth.user.id },
      data: { token: null },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error during logout:", error);
    return NextResponse.json(
      { error: "Logout failed" },
      { status: 500 }
    );
  }
}