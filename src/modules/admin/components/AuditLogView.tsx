"use client";

import React, { useState, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { Search, Filter, ChevronLeft, ChevronRight } from "lucide-react";
import { fetchAuditLogs } from "@/modules/admin/api-client";
import type { AuditLogEntry } from "@/modules/admin/types";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// ─── Badge Color Maps ──────────────────────────────────────────────────────

const actionBadgeColors: Record<string, string> = {
  create: "bg-emerald-100 text-emerald-800",
  update: "bg-blue-100 text-blue-800",
  delete: "bg-red-100 text-red-800",
  login: "bg-purple-100 text-purple-800",
  logout: "bg-zinc-100 text-zinc-700",
  status_change: "bg-orange-100 text-orange-800",
};

const entityBadgeColors: Record<string, string> = {
  product: "bg-cyan-50 text-cyan-800 border-cyan-200",
  category: "bg-amber-50 text-amber-800 border-amber-200",
  order: "bg-indigo-50 text-indigo-800 border-indigo-200",
  user: "bg-violet-50 text-violet-800 border-violet-200",
  review: "bg-rose-50 text-rose-800 border-rose-200",
  auth: "bg-slate-50 text-slate-800 border-slate-200",
};

const roleBadgeColors: Record<string, string> = {
  super_admin: "bg-purple-100 text-purple-800",
  admin: "bg-blue-100 text-blue-800",
  editor: "bg-orange-100 text-orange-800",
  viewer: "bg-zinc-100 text-zinc-700",
};

const roleLabels: Record<string, string> = {
  super_admin: "Super Admin",
  admin: "Admin",
  editor: "Editor",
  viewer: "Viewer",
};

// ─── Helpers ───────────────────────────────────────────────────────────────

function formatAction(action: string): string {
  return action
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function formatEntity(entity: string): string {
  return entity.charAt(0).toUpperCase() + entity.slice(1);
}

function truncateId(id: string | null): string {
  if (!id) return "—";
  if (id.length <= 10) return id;
  return `${id.slice(0, 6)}…${id.slice(-4)}`;
}

function parseDetails(details: string | null): React.ReactNode {
  if (!details) return <span className="text-muted-foreground">—</span>;

  try {
    const parsed = JSON.parse(details);
    if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) {
      const entries = Object.entries(parsed).slice(0, 3);
      return (
        <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs">
          {entries.map(([key, value]) => (
            <span key={key} className="text-muted-foreground">
              <span className="font-medium text-foreground">{key}:</span>{" "}
              {typeof value === "object" ? JSON.stringify(value) : String(value)}
            </span>
          ))}
          {Object.keys(parsed).length > 3 && (
            <span className="text-muted-foreground">+{Object.keys(parsed).length - 3} more</span>
          )}
        </div>
      );
    }
  } catch {
    // Not JSON, show raw string
  }

  // Truncate long strings
  if (details.length > 60) {
    return (
      <span className="text-xs text-muted-foreground" title={details}>
        {details.slice(0, 57)}…
      </span>
    );
  }

  return <span className="text-xs text-muted-foreground">{details}</span>;
}

// ─── Component ─────────────────────────────────────────────────────────────

export default function AuditLogView() {
  const [search, setSearch] = useState("");
  const [entityFilter, setEntityFilter] = useState("");
  const [actionFilter, setActionFilter] = useState("");
  const [page, setPage] = useState(1);

  const limit = 20;

  const { data, isLoading } = useQuery({
    queryKey: [
      "admin",
      "audit-logs",
      { page, limit, search, entity: entityFilter, action: actionFilter },
    ],
    queryFn: () =>
      fetchAuditLogs({
        page,
        limit,
        search: search || undefined,
        entity: entityFilter || undefined,
        action: actionFilter || undefined,
      }),
  });

  const logs = data?.logs ?? [];
  const totalPages = data?.totalPages ?? 1;

  const handleSearch = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearch(e.target.value);
      setPage(1);
    },
    []
  );

  const handleEntityFilter = useCallback((value: string) => {
    setEntityFilter(value === "all" ? "" : value);
    setPage(1);
  }, []);

  const handleActionFilter = useCallback((value: string) => {
    setActionFilter(value === "all" ? "" : value);
    setPage(1);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Audit Log</h1>
        <p className="text-sm text-muted-foreground">
          Track all administrative actions and system events
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search user, entity, action..."
            value={search}
            onChange={handleSearch}
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="size-4 text-muted-foreground hidden sm:block" />
          <Select value={entityFilter || "all"} onValueChange={handleEntityFilter}>
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue placeholder="All Entities" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Entities</SelectItem>
              <SelectItem value="product">Product</SelectItem>
              <SelectItem value="category">Category</SelectItem>
              <SelectItem value="order">Order</SelectItem>
              <SelectItem value="user">User</SelectItem>
              <SelectItem value="review">Review</SelectItem>
              <SelectItem value="auth">Auth</SelectItem>
            </SelectContent>
          </Select>
          <Select value={actionFilter || "all"} onValueChange={handleActionFilter}>
            <SelectTrigger className="w-full sm:w-44">
              <SelectValue placeholder="All Actions" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Actions</SelectItem>
              <SelectItem value="create">Create</SelectItem>
              <SelectItem value="update">Update</SelectItem>
              <SelectItem value="delete">Delete</SelectItem>
              <SelectItem value="login">Login</SelectItem>
              <SelectItem value="logout">Logout</SelectItem>
              <SelectItem value="status_change">Status Change</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-lg border">
        {isLoading ? (
          <div className="space-y-3 p-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : (
          <div className="max-h-[calc(100vh-220px)] overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-border [&::-webkit-scrollbar-track]:bg-transparent">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[160px]">Timestamp</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead className="hidden md:table-cell">Role</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Entity</TableHead>
                  <TableHead className="hidden lg:table-cell">Entity ID</TableHead>
                  <TableHead className="hidden xl:table-cell">Details</TableHead>
                  <TableHead className="hidden xl:table-cell">IP Address</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={8}
                      className="h-24 text-center text-muted-foreground"
                    >
                      No audit logs found
                    </TableCell>
                  </TableRow>
                )}
                {logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                      {format(new Date(log.createdAt), "MMM d, yyyy HH:mm:ss")}
                    </TableCell>
                    <TableCell className="font-medium text-sm whitespace-nowrap">
                      {log.userName}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                          roleBadgeColors[log.userRole] ??
                          "bg-zinc-100 text-zinc-700"
                        }`}
                      >
                        {roleLabels[log.userRole] ?? log.userRole}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium capitalize ${
                          actionBadgeColors[log.action] ??
                          "bg-zinc-100 text-zinc-700"
                        }`}
                      >
                        {formatAction(log.action)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${
                          entityBadgeColors[log.entity] ??
                          "bg-zinc-50 text-zinc-700 border-zinc-200"
                        }`}
                      >
                        {formatEntity(log.entity)}
                      </span>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-xs text-muted-foreground font-mono">
                      {truncateId(log.entityId)}
                    </TableCell>
                    <TableCell className="hidden xl:table-cell max-w-[240px]">
                      {parseDetails(log.details)}
                    </TableCell>
                    <TableCell className="hidden xl:table-cell text-xs text-muted-foreground font-mono">
                      {log.ipAddress || "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              className="size-8"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
            >
              <ChevronLeft className="size-4" />
              <span className="sr-only">Previous</span>
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="size-8"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
            >
              <ChevronRight className="size-4" />
              <span className="sr-only">Next</span>
            </Button>
          </div>
        </div>
      )}
    </motion.div>
  );
}