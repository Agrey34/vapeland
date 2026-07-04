import { NextRequest, NextResponse } from "next/server";
import { db } from "@/modules/shared/db";
import { requireAuth } from "@/modules/shared/auth";

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth(request);
    if (auth.error) return auth.error;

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