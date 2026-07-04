"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { RefreshCw, Shield, Lock, Timer, Database, AlertTriangle, CheckCircle2, XCircle, FileText, Users, Activity } from "lucide-react";
import { fetchSecurityStatus, type SecurityStatus } from "@/modules/admin/api-client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";

// ─── Status Badge ──────────────────────────────────────────────────────────

function StatusBadge({ enabled, label }: { enabled: boolean; label: string }) {
  return (
    <Badge variant="outline" className="gap-1.5">
      {enabled ? (
        <CheckCircle2 className="size-3.5 text-emerald-600" />
      ) : (
        <XCircle className="size-3.5 text-red-500" />
      )}
      <span className={enabled ? "text-emerald-700" : "text-red-600"}>
        {label}
      </span>
    </Badge>
  );
}

function StatusDot({ ok }: { ok: boolean }) {
  return (
    <span className={`inline-block size-2 rounded-full ${ok ? "bg-emerald-500" : "bg-red-500"}`} />
  );
}

// ─── Section Cards ─────────────────────────────────────────────────────────

function SecuritySection({
  icon: Icon,
  title,
  children,
  accent = "bg-emerald-600",
}: {
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
  accent?: string;
}) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <div className={`flex size-8 items-center justify-center rounded-lg ${accent}`}>
            <Icon className="size-4 text-white" />
          </div>
          <CardTitle className="text-base">{title}</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">{children}</CardContent>
    </Card>
  );
}

function InfoRow({ label, value, status }: { label: string; value: string | number; status?: "ok" | "warning" | "danger" }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <div className="flex items-center gap-2">
        {status && <StatusDot ok={status === "ok"} />}
        <span className={`font-medium ${status === "danger" ? "text-red-600" : status === "warning" ? "text-amber-600" : ""}`}>
          {value}
        </span>
      </div>
    </div>
  );
}

// ─── Header Row Component ──────────────────────────────────────────────────

function HeaderItem({ label, value, icon: Icon }: { label: string; value: string | number; icon: React.ElementType }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border p-3">
      <Icon className="size-5 text-muted-foreground shrink-0" />
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-lg font-bold">{value}</p>
      </div>
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────

export default function SecurityPolicyView() {
  const { data, isLoading, refetch, dataUpdatedAt } = useQuery({
    queryKey: ["admin", "security-status"],
    queryFn: fetchSecurityStatus,
    refetchInterval: 60_000, // Refresh every minute
  });

  const security = data?.security;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Security & Compliance</h1>
          <p className="text-sm text-muted-foreground">
            Real-time security posture, access controls, and compliance overview
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          disabled={isLoading}
          className="w-fit gap-2"
        >
          <RefreshCw className={`size-3.5 ${dataUpdatedAt ? "animate-in spin-1" : ""}`} />
          Refresh
        </Button>
      </div>

      {isLoading && (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-48 w-full" />
          ))}
        </div>
      )}

      {security && (
        <>
          {/* Quick Stats */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <HeaderItem label="Active Sessions" value={security.session.activeSessions} icon={Users} />
            <HeaderItem label="Locked Accounts" value={security.accounts.lockedUsers} icon={Lock} />
            <HeaderItem label="Failed Logins (24h)" value={security.rateLimiting.recentFailedLogins24h} icon={AlertTriangle} />
            <HeaderItem label="Audit Log Entries" value={security.audit.totalLogEntries} icon={FileText} />
          </div>

          {/* Main Security Grid */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Automatic Session Timeout */}
            <SecuritySection icon={Timer} title="Automatic Session Timeout" accent="bg-orange-600">
              <InfoRow label="Session Duration" value={`${security.session.timeoutHours} hours`} status="ok" />
              <InfoRow label="Active Sessions" value={security.session.activeSessions} />
              <InfoRow label="Expired (stale tokens)" value={security.session.expiredSessions} status={security.session.expiredSessions > 0 ? "warning" : "ok"} />
              <Separator />
              <p className="text-xs text-muted-foreground">
                Sessions automatically expire after {security.session.timeoutHours}h. Expired tokens are
                cleared on next request. Users must re-authenticate.
              </p>
            </SecuritySection>

            {/* Rate Limiting & Lockout */}
            <SecuritySection icon={Shield} title="Rate Limiting & Account Lockout" accent="bg-red-600">
              <InfoRow label="Max Failed Attempts" value={security.rateLimiting.maxFailedAttempts} />
              <InfoRow label="Lockout Duration" value={`${security.rateLimiting.lockoutDurationMinutes} min`} />
              <InfoRow label="Successful Logins (24h)" value={security.rateLimiting.recentSuccessfulLogins24h} status="ok" />
              <InfoRow label="Users with Failed Attempts" value={security.accounts.usersWithFailedAttempts} status={security.accounts.usersWithFailedAttempts > 0 ? "warning" : "ok"} />
              <Separator />
              <p className="text-xs text-muted-foreground">
                IP-based rate limiting: {security.rateLimiting.maxFailedAttempts} failed attempts within 15 min
                triggers a {security.rateLimiting.lockoutDurationMinutes}-minute lockout. Account-level lockout
                runs in parallel at the DB level.
              </p>
            </SecuritySection>

            {/* API Authentication & Authorization */}
            <SecuritySection icon={Lock} title="API Authentication & Authorization" accent="bg-purple-600">
              <div className="space-y-2">
                <InfoRow label="Authentication" value="Token-based (crypto.randomBytes)" status="ok" />
                <InfoRow label="Authorization" value="RBAC (4 roles, 16 permissions)" status="ok" />
                <InfoRow label="Row-Level Security" value={security.infrastructure.rlsEnabled ? "PostgreSQL RLS" : "Disabled"} status={security.infrastructure.rlsEnabled ? "ok" : "danger"} />
                <InfoRow label="Total Users" value={security.accounts.totalUsers} />
                <InfoRow label="Active Users" value={security.accounts.activeUsers} />
                <InfoRow label="Locked Users" value={security.accounts.lockedUsers} status={security.accounts.lockedUsers > 0 ? "danger" : "ok"} />
              </div>
              <Separator />
              <p className="text-xs text-muted-foreground">
                Cryptographic random tokens (256-bit). RBAC enforced at application layer.
                PostgreSQL RLS enforces row-level access at the database level (defense in depth).
              </p>
            </SecuritySection>

            {/* Security Headers */}
            <SecuritySection icon={Shield} title="Security Headers" accent="bg-cyan-600">
              <div className="flex flex-wrap gap-2">
                <StatusBadge enabled={!!security.headers.contentSecurityPolicy} label="CSP" />
                <StatusBadge enabled={security.headers.xFrameOptions === "DENY"} label="X-Frame-Options" />
                <StatusBadge enabled={security.headers.xContentTypeOptions === "nosniff"} label="X-Content-Type-Options" />
                <StatusBadge enabled={security.headers.referrerPolicy === "strict-origin-when-cross-origin"} label="Referrer-Policy" />
                <StatusBadge enabled={!!security.headers.permissionsPolicy} label="Permissions-Policy" />
                <StatusBadge enabled={!!security.headers.hsts} label="HSTS" />
                <StatusBadge enabled={!security.headers.xPoweredBy} label="No X-Powered-By" />
              </div>
              <Separator />
              <p className="text-xs text-muted-foreground">
                All responses include security headers via Next.js middleware.
                HSTS is active in production only (with preload, 1-year max-age).
              </p>
            </SecuritySection>

            {/* Secure Backups & Disaster Recovery */}
            <SecuritySection icon={Database} title="Secure Backups & Disaster Recovery" accent="bg-emerald-600">
              <InfoRow label="Database" value={security.infrastructure.database} status="ok" />
              <InfoRow label="Connection Encryption" value={security.infrastructure.connectionEncrypted ? "TLS/SSL" : "None"} status={security.infrastructure.connectionEncrypted ? "ok" : "danger"} />
              <InfoRow label="Host Region" value={security.infrastructure.hostRegion} />
              <InfoRow label="Point-in-Time Recovery" value="Built-in (Neon)" status="ok" />
              <InfoRow label="Branching" value="Supported (Neon)" status="ok" />
              <Separator />
              <p className="text-xs text-muted-foreground">
                Neon provides automatic daily backups with 7-day retention and point-in-time
                recovery. Database branching allows safe schema migrations and testing.
                Connection pooling via PgBouncer included.
              </p>
            </SecuritySection>

            {/* Incident Response & Compliance */}
            <SecuritySection icon={Activity} title="Incident Response & Compliance" accent="bg-amber-600">
              <div className="space-y-2.5 text-sm">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                  <div>
                    <p className="font-medium">Breach Detection</p>
                    <p className="text-xs text-muted-foreground">
                      Audit logs capture every admin action with IP, user agent, timestamp, and change details.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                  <div>
                    <p className="font-medium">Access Review</p>
                    <p className="text-xs text-muted-foreground">
                      Role-based access with 4 tiers. User activity visible in Audit Log section.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                  <div>
                    <p className="font-medium">Security Training</p>
                    <p className="text-xs text-muted-foreground">
                      Documented policies, role permissions, and security posture visible in this panel.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                  <div>
                    <p className="font-medium">Regular Assessments</p>
                    <p className="text-xs text-muted-foreground">
                      This security panel auto-refreshes. Manual assessments should be conducted quarterly.
                    </p>
                  </div>
                </div>
              </div>
            </SecuritySection>
          </div>

          {/* Footer */}
          <div className="rounded-lg border bg-muted/30 p-4">
            <p className="text-xs text-muted-foreground">
              <span className="font-medium">Last checked:</span>{" "}
              {format(new Date(security.checkedAt), "PPP p")} •
              <span className="font-medium ml-3">Database:</span>{" "}
              {security.infrastructure.database} (RLS {security.infrastructure.rlsEnabled ? "enabled" : "disabled"}) •
              <span className="font-medium ml-3">Connection:</span>{" "}
              {security.infrastructure.connectionEncrypted ? "Encrypted (TLS)" : "Unencrypted"}
            </p>
          </div>
        </>
      )}
    </motion.div>
  );
}