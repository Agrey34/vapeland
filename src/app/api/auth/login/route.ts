import { NextRequest, NextResponse } from "next/server";
import { db, setRlsContext } from "@/modules/shared/db";
import { verifyPassword, generateToken } from "@/modules/shared/auth";
import { getPermissionsForRole } from "@/modules/shared/rbac";
import { logActionAsync } from "@/modules/admin/services/audit.service";

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    const user = await db.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    if (!verifyPassword(password, user.password)) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    if (!user.active) {
      return NextResponse.json(
        { error: "Account is deactivated. Contact an administrator." },
        { status: 403 }
      );
    }

    const token = generateToken();

    // Set RLS context before updating the user (needed for User UPDATE policy)
    await setRlsContext(db, { userId: user.id, role: user.role });

    await db.user.update({
      where: { id: user.id },
      data: { token },
    });

    const permissions = getPermissionsForRole(user.role as "super_admin" | "admin" | "editor" | "viewer");

    logActionAsync({
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: "login",
      entity: "auth",
      entityId: user.id,
      details: { email: user.email, role: user.role },
      ipAddress: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || null,
      userAgent: request.headers.get("user-agent") || null,
    });

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        permissions,
      },
      token,
    });
  } catch (error) {
    console.error("Error during login:", error);
    return NextResponse.json(
      { error: "Login failed" },
      { status: 500 }
    );
  }
}