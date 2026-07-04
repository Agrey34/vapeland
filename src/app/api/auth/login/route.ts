import { NextRequest, NextResponse } from "next/server";
import { db, setRlsContext } from "@/modules/shared/db";
import {
  verifyPassword,
  generateToken,
  SESSION_TIMEOUT_MS,
  MAX_FAILED_ATTEMPTS,
  LOCKOUT_DURATION_MS,
} from "@/modules/shared/auth";
import { getPermissionsForRole } from "@/modules/shared/rbac";
import { logActionAsync } from "@/modules/admin/services/audit.service";

// ─── In-Memory Rate Limiter ─────────────────────────────────────────────────
// Tracks failed login attempts per IP address.
// In production, use Redis or a database-backed store.

interface RateLimitEntry {
  attempts: number;
  firstAttemptAt: number;
  lockedUntil: number | null;
}

const rateLimitMap = new Map<string, RateLimitEntry>();

/** Cleanup old entries every 10 minutes */
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of rateLimitMap) {
    // Remove entries older than 1 hour that aren't locked
    if (!entry.lockedUntil && now - entry.firstAttemptAt > 3_600_000) {
      rateLimitMap.delete(key);
    }
    // Remove expired locks
    if (entry.lockedUntil && now > entry.lockedUntil) {
      rateLimitMap.delete(key);
    }
  }
}, 10 * 60 * 1000);

function getClientIp(request: NextRequest): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

function checkRateLimit(ip: string): { allowed: boolean; retryAfterMs: number } {
  const entry = rateLimitMap.get(ip);
  const now = Date.now();

  if (!entry) return { allowed: true, retryAfterMs: 0 };

  // Check if currently locked
  if (entry.lockedUntil && now < entry.lockedUntil) {
    return { allowed: false, retryAfterMs: entry.lockedUntil - now };
  }

  // Check if locked period expired — reset
  if (entry.lockedUntil && now >= entry.lockedUntil) {
    rateLimitMap.delete(ip);
    return { allowed: true, retryAfterMs: 0 };
  }

  // Check attempt window (5 attempts per 15 minutes)
  const windowMs = 15 * 60 * 1000;
  if (now - entry.firstAttemptAt > windowMs) {
    rateLimitMap.delete(ip);
    return { allowed: true, retryAfterMs: 0 };
  }

  if (entry.attempts >= MAX_FAILED_ATTEMPTS) {
    // Lock the IP
    const lockedUntil = now + LOCKOUT_DURATION_MS;
    entry.lockedUntil = lockedUntil;
    rateLimitMap.set(ip, entry);
    return { allowed: false, retryAfterMs: LOCKOUT_DURATION_MS };
  }

  return { allowed: true, retryAfterMs: 0 };
}

function recordFailedAttempt(ip: string): void {
  const now = Date.now();
  const entry = rateLimitMap.get(ip) || { attempts: 0, firstAttemptAt: now, lockedUntil: null };
  entry.attempts += 1;
  if (!rateLimitMap.has(ip)) {
    entry.firstAttemptAt = now;
  }
  rateLimitMap.set(ip, entry);
}

function clearFailedAttempts(ip: string): void {
  rateLimitMap.delete(ip);
}

export async function POST(request: NextRequest) {
  const clientIp = getClientIp(request);

  // ─── Rate Limit Check ───────────────────────────────────────────────────
  const { allowed, retryAfterMs } = checkRateLimit(clientIp);
  if (!allowed) {
    const retryAfterSec = Math.ceil(retryAfterMs / 1000);
    return NextResponse.json(
      {
        error: `Too many failed login attempts. Try again in ${retryAfterSec} second(s).`,
        code: "RATE_LIMITED",
        retryAfter: retryAfterSec,
      },
      {
        status: 429,
        headers: { "Retry-After": String(retryAfterSec) },
      }
    );
  }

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
      recordFailedAttempt(clientIp);
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    // ─── Account Lockout Check (DB-level) ──────────────────────────────────
    if (user.lockedUntil && new Date() < user.lockedUntil) {
      const remainingMs = user.lockedUntil.getTime() - Date.now();
      const remainingMin = Math.ceil(remainingMs / 60_000);
      return NextResponse.json(
        {
          error: `Account is locked. Try again in ${remainingMin} minute(s).`,
          code: "ACCOUNT_LOCKED",
        },
        { status: 423 }
      );
    }

    // ─── Password Verification ─────────────────────────────────────────────
    if (!verifyPassword(password, user.password)) {
      recordFailedAttempt(clientIp);

      // Increment DB-level failed attempts
      const newFailedAttempts = (user.failedAttempts || 0) + 1;
      const updateData: Record<string, unknown> = { failedAttempts: newFailedAttempts };

      // Lock account if threshold reached
      if (newFailedAttempts >= MAX_FAILED_ATTEMPTS) {
        updateData.lockedUntil = new Date(Date.now() + LOCKOUT_DURATION_MS);
      }

      await db.user.update({
        where: { id: user.id },
        data: updateData,
      });

      const remainingAttempts = MAX_FAILED_ATTEMPTS - newFailedAttempts;
      if (remainingAttempts > 0) {
        return NextResponse.json(
          {
            error: "Invalid email or password",
            code: "INVALID_CREDENTIALS",
            remainingAttempts,
          },
          { status: 401 }
        );
      } else {
        return NextResponse.json(
          {
            error: "Account has been locked due to too many failed attempts. Contact an administrator.",
            code: "ACCOUNT_LOCKED",
          },
          { status: 423 }
        );
      }
    }

    // ─── Successful Login ──────────────────────────────────────────────────
    const token = generateToken();
    const tokenExpiresAt = new Date(Date.now() + SESSION_TIMEOUT_MS);

    // Set RLS context before updating the user (needed for User UPDATE policy)
    await setRlsContext(db, { userId: user.id, role: user.role });

    await db.user.update({
      where: { id: user.id },
      data: {
        token,
        tokenExpiresAt,
        lastLoginAt: new Date(),
        loginCount: (user.loginCount || 0) + 1,
        failedAttempts: 0,
        lockedUntil: null,
      },
    });

    // Clear rate limit for this IP on successful login
    clearFailedAttempts(clientIp);

    const permissions = getPermissionsForRole(user.role as "super_admin" | "admin" | "editor" | "viewer");

    logActionAsync({
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: "login",
      entity: "auth",
      entityId: user.id,
      details: {
        email: user.email,
        role: user.role,
        sessionTimeout: `${SESSION_TIMEOUT_MS / 3600_000}h`,
      },
      ipAddress: clientIp,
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
      sessionExpiresAt: tokenExpiresAt.toISOString(),
    });
  } catch (error) {
    console.error("Error during login:", error);
    return NextResponse.json(
      { error: "Login failed" },
      { status: 500 }
    );
  }
}