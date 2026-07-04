import { NextRequest, NextResponse } from "next/server";
import { requireAuth, type Permission } from "@/modules/shared/auth";
import { db } from "@/modules/shared/db";
import { SESSION_TIMEOUT_MS, MAX_FAILED_ATTEMPTS, LOCKOUT_DURATION_MS } from "@/modules/shared/auth";
import { PERMISSIONS } from "@/modules/shared/rbac";

export async function GET(request: NextRequest) {
  const auth = await requireAuth(request, [PERMISSIONS.security.view as Permission]);
  if (auth.error) return auth.error;

  try {
    // ─── Gather Security Status Data ───────────────────────────────────────

    const totalUsers = await db.user.count();
    const activeUsers = await db.user.count({ where: { active: true } });
    const lockedUsers = await db.user.count({
      where: { lockedUntil: { gt: new Date() } },
    });
    const activeSessions = await db.user.count({
      where: {
        token: { not: null },
        tokenExpiresAt: { gt: new Date() },
      },
    });
    const expiredSessions = await db.user.count({
      where: {
        token: { not: null },
        tokenExpiresAt: { lte: new Date() },
      },
    });

    // Recent failed logins (last 24h)
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentFailedLogins = await db.auditLog.count({
      where: {
        action: "login",
        entity: "auth",
        createdAt: { gte: oneDayAgo },
      },
    });

    // Recent successful logins (last 24h)
    const recentSuccessfulLogins = await db.auditLog.count({
      where: {
        action: "login",
        createdAt: { gte: oneDayAgo },
      },
    });

    // Users with failed attempts > 0
    const usersWithFailedAttempts = await db.user.count({
      where: { failedAttempts: { gt: 0 } },
    });

    // Total audit log entries
    const totalAuditLogs = await db.auditLog.count();

    const securityStatus = {
      // Session security
      session: {
        timeoutHours: SESSION_TIMEOUT_MS / 3600_000,
        activeSessions,
        expiredSessions,
      },
      // Account security
      accounts: {
        totalUsers,
        activeUsers,
        lockedUsers,
        usersWithFailedAttempts,
      },
      // Rate limiting
      rateLimiting: {
        maxFailedAttempts: MAX_FAILED_ATTEMPTS,
        lockoutDurationMinutes: LOCKOUT_DURATION_MS / 60_000,
        recentFailedLogins24h: recentFailedLogins,
        recentSuccessfulLogins24h: recentSuccessfulLogins,
      },
      // Audit & compliance
      audit: {
        totalLogEntries: totalAuditLogs,
      },
      // Infrastructure
      infrastructure: {
        database: "Neon PostgreSQL",
        rlsEnabled: true,
        connectionEncrypted: true,
        hostRegion: process.env.DATABASE_URL?.includes("aws") ? "AWS" : "Unknown",
      },
      // Security headers
      headers: {
        contentSecurityPolicy: true,
        xFrameOptions: "DENY",
        xContentTypeOptions: "nosniff",
        referrerPolicy: "strict-origin-when-cross-origin",
        permissionsPolicy: true,
        hsts: process.env.NODE_ENV === "production",
        xPoweredBy: false,
      },
      // Timestamp
      checkedAt: new Date().toISOString(),
    };

    return NextResponse.json({ security: securityStatus });
  } catch (error) {
    console.error("Security status error:", error);
    return NextResponse.json({ error: "Failed to fetch security status" }, { status: 500 });
  }
}