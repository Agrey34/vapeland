import { db, setRlsContext, type RlsContext } from "@/modules/shared/db";
import { type Role, getPermissionsForRole, type Permission } from "@/modules/shared/rbac";
import { NextRequest, NextResponse } from "next/server";
import { createHash, randomBytes } from "crypto";

// ─── Password Hashing (SHA-256 + salt, simple for demo) ──────────────────────

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = createHash("sha256").update(salt + password).digest("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const computed = createHash("sha256").update(salt + password).digest("hex");
  return hash === computed;
}

// ─── Token Generation ────────────────────────────────────────────────────────

export function generateToken(): string {
  return randomBytes(32).toString("hex");
}

// ─── Auth Context ────────────────────────────────────────────────────────────

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  active: boolean;
  permissions: Permission[];
}

export type AuthResult =
  | { user: AuthUser; error?: never }
  | { user?: never; error: NextResponse };

/**
 * Extract and validate auth token from request.
 * Returns { user } on success, or { error: NextResponse } on failure.
 *
 * This also sets the PostgreSQL RLS session variables (app.current_role,
 * app.current_user_id, app.rls_bypass) on the database connection so that
 * all subsequent queries in this request are subject to RLS policies.
 *
 * Use in API routes like:
 *   const auth = await requireAuth(request, ["products:create"]);
 *   if (auth.error) return auth.error;
 *   // auth.user is available
 *   // RLS context is set — all queries are RLS-filtered
 */
export async function requireAuth(
  request: NextRequest,
  requiredPermissions?: Permission[]
): Promise<AuthResult> {
  const authHeader = request.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7)
    : null;

  if (!token) {
    return {
      error: NextResponse.json(
        { error: "Authentication required. Please log in." },
        { status: 401 }
      ),
    };
  }

  const user = await db.user.findUnique({
    where: { token },
  });

  if (!user) {
    return {
      error: NextResponse.json(
        { error: "Invalid or expired session. Please log in again." },
        { status: 401 }
      ),
    };
  }

  if (!user.active) {
    return {
      error: NextResponse.json(
        { error: "Account is deactivated. Contact an administrator." },
        { status: 403 }
      ),
    };
  }

  const role = user.role as Role;
  const permissions = getPermissionsForRole(role);

  if (requiredPermissions && requiredPermissions.length > 0) {
    const hasAll = requiredPermissions.every((p) => permissions.includes(p));
    if (!hasAll) {
      return {
        error: NextResponse.json(
          {
            error: "Insufficient permissions.",
            required: requiredPermissions,
            yourPermissions: permissions,
          },
          { status: 403 }
        ),
      };
    }
  }

  // ─── Set RLS context on the DB connection ──────────────────────────────
  // This ensures all subsequent Prisma queries in this request are
  // filtered by PostgreSQL's Row-Level Security policies.
  const rlsContext: RlsContext = { userId: user.id, role };
  await setRlsContext(db, rlsContext);

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role,
      active: user.active,
      permissions,
    },
  };
}