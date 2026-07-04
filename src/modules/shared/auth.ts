import { db, setRlsContext, type RlsContext } from "@/modules/shared/db";
import { type Role, getPermissionsForRole, type Permission } from "@/modules/shared/rbac";
import { NextRequest, NextResponse } from "next/server";
import { createHash, randomBytes } from "crypto";

// ─── Security Configuration ──────────────────────────────────────────────────

/** Session timeout in milliseconds (default: 24 hours) */
export const SESSION_TIMEOUT_MS = 24 * 60 * 60 * 1000;

/** Max failed login attempts before account lockout */
export const MAX_FAILED_ATTEMPTS = 5;

/** Account lockout duration in milliseconds (default: 30 minutes) */
export const LOCKOUT_DURATION_MS = 30 * 60 * 1000;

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
 * Security checks performed:
 *   1. Token presence
 *   2. Token validity (exists in DB)
 *   3. Account active status
 *   4. Session timeout (tokenExpiresAt)
 *   5. RBAC permission check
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
        { error: "Authentication required. Please log in.", code: "AUTH_REQUIRED" },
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
        { error: "Invalid or expired session. Please log in again.", code: "TOKEN_INVALID" },
        { status: 401 }
      ),
    };
  }

  if (!user.active) {
    return {
      error: NextResponse.json(
        { error: "Account is deactivated. Contact an administrator.", code: "ACCOUNT_DEACTIVATED" },
        { status: 403 }
      ),
    };
  }

  // ─── Session Timeout Check ───────────────────────────────────────────────
  if (user.tokenExpiresAt && new Date() > user.tokenExpiresAt) {
    // Clear the expired token
    await db.user.update({
      where: { id: user.id },
      data: { token: null, tokenExpiresAt: null },
    }).catch(() => {});

    return {
      error: NextResponse.json(
        { error: "Session expired. Please log in again.", code: "SESSION_EXPIRED" },
        { status: 401 }
      ),
    };
  }

  // ─── Account Lockout Check ───────────────────────────────────────────────
  if (user.lockedUntil && new Date() < user.lockedUntil) {
    const remainingMs = user.lockedUntil.getTime() - Date.now();
    const remainingMin = Math.ceil(remainingMs / 60_000);
    return {
      error: NextResponse.json(
        {
          error: `Account temporarily locked due to too many failed login attempts. Try again in ${remainingMin} minute(s).`,
          code: "ACCOUNT_LOCKED",
          lockedUntil: user.lockedUntil.toISOString(),
        },
        { status: 423 }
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
            code: "INSUFFICIENT_PERMISSIONS",
            required: requiredPermissions,
            yourPermissions: permissions,
          },
          { status: 403 }
        ),
      };
    }
  }

  // ─── Set RLS context on the DB connection ──────────────────────────────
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