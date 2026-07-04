import { cache } from "react";
import { db } from "@/modules/shared/db";
import { Prisma } from "@prisma/client";
import type { Role } from "@/modules/shared/rbac";
import type { NextRequest } from "next/server";
import type { AuthUser } from "@/modules/shared/auth";

// ─── Types ──────────────────────────────────────────────────────────────────

export interface AuditLogEntry {
  id: string;
  userId: string;
  userName: string;
  userRole: string;
  action: string;
  entity: string;
  entityId: string | null;
  details: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
}

export interface GetAuditLogsParams {
  entity?: string;
  action?: string;
  userId?: string;
  page?: number;
  limit?: number;
  search?: string;
}

// ─── RSL: Role-based field visibility ──────────────────────────────────────

/**
 * Returns the set of sensitive fields that should be redacted for a given role.
 * Super admins see everything. Other roles have certain fields hidden.
 */
export function getRedactedFields(role: Role): string[] {
  switch (role) {
    case "super_admin":
      return [];
    case "admin":
      return []; // admins see most things
    case "editor":
      return ["user:password", "user:token"];
    case "viewer":
      return [
        "order:shippingAddress",  // PII
        "user:password",
        "user:token",
        "order:sessionId",        // session identifiers
      ];
    default:
      return ["user:password", "user:token"];
  }
}

/**
 * Check if a specific field path should be redacted for a role.
 */
export function isFieldRedacted(role: Role, fieldPath: string): boolean {
  return getRedactedFields(role).some(
    (rf) => fieldPath === rf || fieldPath.startsWith(rf + ".")
  );
}

/**
 * Redact sensitive fields in an order object based on the viewer's role.
 */
export function redactOrderForRole<T extends Record<string, unknown>>(
  order: T,
  role: Role
): T {
  if (isFieldRedacted(role, "order:shippingAddress")) {
    const addr = order.shippingAddress;
    if (typeof addr === "string") {
      try {
        const parsed = JSON.parse(addr);
        const redacted = {
          ...parsed,
          address: "***REDACTED***",
          city: "***REDACTED***",
          zip: "***REDACTED***",
          phone: parsed.phone ? "***REDACTED***" : undefined,
        };
        return { ...order, shippingAddress: JSON.stringify(redacted) };
      } catch {
        return { ...order, shippingAddress: "***REDACTED***" };
      }
    }
  }
  return order;
}

// ─── Log Action ────────────────────────────────────────────────────────────

export interface LogActionParams {
  userId: string;
  userName: string;
  userRole: string;
  action: "create" | "update" | "delete" | "login" | "logout" | "status_change";
  entity: string;
  entityId?: string;
  details?: Record<string, unknown>;
  ipAddress?: string | null;
  userAgent?: string | null;
}

/**
 * Log an auditable action. This is NOT cached — it always writes to DB.
 */
export async function logAction(params: LogActionParams): Promise<void> {
  const { userId, userName, userRole, action, entity, entityId, details, ipAddress, userAgent } = params;

  await db.auditLog.create({
    data: {
      userId,
      userName,
      userRole,
      action,
      entity,
      entityId: entityId ?? null,
      details: details ? JSON.stringify(details) : null,
      ipAddress: ipAddress ?? null,
      userAgent: userAgent ? userAgent.slice(0, 500) : null,
    },
  });
}

// ─── Get Audit Logs (cached) ────────────────────────────────────────────────

async function _getAuditLogs(
  params: GetAuditLogsParams
): Promise<{ logs: AuditLogEntry[]; total: number; page: number; totalPages: number }> {
  const {
    entity,
    action,
    userId,
    page = 1,
    limit = 20,
    search,
  } = params;

  const where: Prisma.AuditLogWhereInput = {};

  if (entity) where.entity = entity;
  if (action) where.action = action;
  if (userId) where.userId = userId;
  if (search) {
    where.OR = [
      { userName: { contains: search } },
      { entity: { contains: search } },
      { action: { contains: search } },
      { entityId: { contains: search } },
    ];
  }

  const [logs, total] = await Promise.all([
    db.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    db.auditLog.count({ where }),
  ]);

  return {
    logs: logs as unknown as AuditLogEntry[],
    total,
    page,
    totalPages: Math.ceil(total / limit),
  };
}

export const getAuditLogs = cache(_getAuditLogs);

// ─── Helpers ───────────────────────────────────────────────────────────────

/**
 * Extract audit context from a request + authenticated user.
 * Use in route handlers to build params for logAction().
 */
export function buildAuditContext(request: NextRequest, user: AuthUser): Omit<LogActionParams, "action" | "entity"> {
  const forwarded = request.headers.get("x-forwarded-for");
  return {
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    ipAddress: forwarded?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || null,
    userAgent: request.headers.get("user-agent") || null,
  };
}

/**
 * Fire-and-forget audit log — doesn't block the response.
 */
export function logActionAsync(params: LogActionParams): void {
  logAction(params).catch((err) => {
    console.error("Audit log write failed:", err);
  });
}