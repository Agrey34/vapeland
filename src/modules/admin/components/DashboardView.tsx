"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { format, formatDistanceToNow } from "date-fns";
import {
  DollarSign,
  ShoppingBag,
  Package,
  FolderTree,
  AlertTriangle,
  Clock,
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { motion } from "framer-motion";
import { fetchAdminStats, fetchAuditLogs } from "@/modules/admin/api-client";
import type { AdminOrder, AuditLogEntry } from "@/modules/admin/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/modules/shared/utils";

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

function formatCurrency(value: number): string {
  return currencyFormatter.format(value);
}

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  processing: "bg-blue-100 text-blue-800 border-blue-200",
  shipped: "bg-orange-100 text-orange-800 border-orange-200",
  delivered: "bg-green-100 text-green-800 border-green-200",
  cancelled: "bg-red-100 text-red-800 border-red-200",
};

const paymentColors: Record<string, string> = {
  paid: "bg-green-100 text-green-800 border-green-200",
  pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  failed: "bg-red-100 text-red-800 border-red-200",
  refunded: "bg-zinc-100 text-zinc-700 border-zinc-200",
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium capitalize ${
        statusColors[status.toLowerCase()] ?? "bg-zinc-100 text-zinc-700 border-zinc-200"
      }`}
    >
      {status}
    </span>
  );
}

function PaymentBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium capitalize ${
        paymentColors[status.toLowerCase()] ?? "bg-zinc-100 text-zinc-700 border-zinc-200"
      }`}
    >
      {status}
    </span>
  );
}

function KPICard({
  title,
  value,
  icon: Icon,
  accent,
  loading,
}: {
  title: string;
  value: string;
  icon: React.ElementType;
  accent: string;
  loading: boolean;
}) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            {loading ? (
              <Skeleton className="mt-2 h-8 w-28" />
            ) : (
              <p className="mt-2 text-2xl font-bold tracking-tight">{value}</p>
            )}
          </div>
          <div
            className={`flex size-10 items-center justify-center rounded-lg ${accent}`}
          >
            <Icon className="size-5 text-white" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function RecentOrdersTable({
  orders,
  loading,
}: {
  orders: AdminOrder[];
  loading: boolean;
}) {
  if (loading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-36" />
        </CardHeader>
        <CardContent className="p-0">
          <div className="space-y-3 px-6 pb-6">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Recent Orders</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="max-h-96 overflow-y-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order #</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Payment</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                    No recent orders
                  </TableCell>
                </TableRow>
              )}
              {orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-medium">{order.orderNumber}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {format(new Date(order.createdAt), "MMM d, yyyy")}
                  </TableCell>
                  <TableCell>{formatCurrency(order.total)}</TableCell>
                  <TableCell>
                    <StatusBadge status={order.status} />
                  </TableCell>
                  <TableCell>
                    <PaymentBadge status={order.paymentStatus} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}

function RecentActivityList({
  logs,
  loading,
}: {
  logs: AuditLogEntry[];
  loading: boolean;
}) {
  const actionBadgeColors: Record<string, string> = {
    create: "bg-emerald-100 text-emerald-800",
    update: "bg-blue-100 text-blue-800",
    delete: "bg-red-100 text-red-800",
    login: "bg-purple-100 text-purple-800",
    logout: "bg-zinc-100 text-zinc-700",
    status_change: "bg-orange-100 text-orange-800",
  };

  function formatAction(action: string): string {
    return action
      .split("_")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-36" />
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-0">
          {logs.length === 0 && (
            <p className="text-sm text-muted-foreground">No recent activity</p>
          )}
          {logs.map((log, idx) => (
            <div
              key={log.id}
              className={cn(
                "flex items-center gap-3 py-2.5",
                idx < logs.length - 1 && "border-b last:border-b-0"
              )}
            >
              <span
                className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-xs font-medium capitalize ${
                  actionBadgeColors[log.action] ?? "bg-zinc-100 text-zinc-700"
                }`}
              >
                {formatAction(log.action)}
              </span>
              <span className="text-sm font-medium capitalize text-foreground">
                {log.entity}
              </span>
              <span className="text-sm text-muted-foreground truncate">
                {log.userName}
              </span>
              <span className="ml-auto shrink-0 text-xs text-muted-foreground whitespace-nowrap">
                {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function TopProductsList({
  products,
  loading,
}: {
  products: { name: string; sold: number; revenue: number }[];
  loading: boolean;
}) {
  if (loading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-32" />
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Top Products</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {products.length === 0 && (
            <p className="text-sm text-muted-foreground">No product data</p>
          )}
          {products.map((product, idx) => (
            <div
              key={product.name}
              className="flex items-center justify-between rounded-lg border p-3"
            >
              <div className="flex items-center gap-3">
                <span className="flex size-6 items-center justify-center rounded-full bg-muted text-xs font-semibold text-muted-foreground">
                  {idx + 1}
                </span>
                <span className="text-sm font-medium">{product.name}</span>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium">{product.sold} sold</p>
                <p className="text-xs text-muted-foreground">
                  {formatCurrency(product.revenue)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export default function DashboardView() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: fetchAdminStats,
  });

  const stats = data?.stats;

  const { data: auditData, isLoading: auditLoading } = useQuery({
    queryKey: ["admin", "audit-recent"],
    queryFn: () => fetchAuditLogs({ limit: 10 }),
    refetchInterval: 30_000,
  });

  const revenueData = React.useMemo(() => {
    if (!stats?.revenueByDay) return [];
    return stats.revenueByDay.map((d) => ({
      ...d,
      date: format(new Date(d.date), "MMM d"),
    }));
  }, [stats]);

  const statusData = React.useMemo(() => {
    if (!stats?.ordersByStatus) return [];
    return Object.entries(stats.ordersByStatus).map(([status, count]) => ({
      status: status.charAt(0).toUpperCase() + status.slice(1),
      count,
    }));
  }, [stats]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Overview of your store performance
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KPICard
          title="Total Revenue"
          value={stats ? formatCurrency(stats.totalRevenue) : ""}
          icon={DollarSign}
          accent="bg-emerald-600"
          loading={isLoading}
        />
        <KPICard
          title="Total Orders"
          value={stats ? String(stats.totalOrders) : ""}
          icon={ShoppingBag}
          accent="bg-blue-600"
          loading={isLoading}
        />
        <KPICard
          title="Total Products"
          value={stats ? String(stats.totalProducts) : ""}
          icon={Package}
          accent="bg-orange-600"
          loading={isLoading}
        />
        <KPICard
          title="Total Categories"
          value={stats ? String(stats.totalCategories) : ""}
          icon={FolderTree}
          accent="bg-purple-600"
          loading={isLoading}
        />
      </div>

      {/* Alert Cards */}
      {!isLoading && stats && (
        <div className="grid gap-4 sm:grid-cols-2">
          {stats.lowStockProducts > 0 && (
            <Card className="border-yellow-200 bg-yellow-50">
              <CardContent className="flex items-center gap-3 p-4">
                <AlertTriangle className="size-5 shrink-0 text-yellow-600" />
                <div>
                  <p className="text-sm font-medium text-yellow-800">
                    Low Stock Alert
                  </p>
                  <p className="text-xs text-yellow-700">
                    {stats.lowStockProducts} product
                    {stats.lowStockProducts !== 1 ? "s" : ""} with stock below 10
                    units
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
          {stats.pendingOrders > 0 && (
            <Card className="border-blue-200 bg-blue-50">
              <CardContent className="flex items-center gap-3 p-4">
                <Clock className="size-5 shrink-0 text-blue-600" />
                <div>
                  <p className="text-sm font-medium text-blue-800">
                    Pending Orders
                  </p>
                  <p className="text-xs text-blue-700">
                    {stats.pendingOrders} order
                    {stats.pendingOrders !== 1 ? "s" : ""} awaiting processing
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Revenue Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Revenue (Last 7 Days)</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-[260px] w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={revenueData}>
                  <defs>
                    <linearGradient
                      id="revenueGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop
                        offset="100%"
                        stopColor="#10b981"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis
                    dataKey="date"
                    className="text-xs"
                    tick={{ fill: "hsl(var(--muted-foreground))" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    className="text-xs"
                    tick={{ fill: "hsl(var(--muted-foreground))" }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v: number) => `$${v}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--popover))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                    formatter={(value: number) => [formatCurrency(value), "Revenue"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#10b981"
                    fill="url(#revenueGradient)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Orders by Status Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Orders by Status</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-[260px] w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={statusData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis
                    dataKey="status"
                    className="text-xs"
                    tick={{ fill: "hsl(var(--muted-foreground))" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    className="text-xs"
                    tick={{ fill: "hsl(var(--muted-foreground))" }}
                    axisLine={false}
                    tickLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--popover))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Bar
                    dataKey="count"
                    fill="hsl(var(--primary))"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bottom Section */}
      <div className="grid gap-6 lg:grid-cols-3">
        <RecentOrdersTable
          orders={stats?.recentOrders ?? []}
          loading={isLoading}
        />
        <TopProductsList
          products={stats?.topProducts ?? []}
          loading={isLoading}
        />
        <RecentActivityList
          logs={auditData?.logs ?? []}
          loading={auditLoading}
        />
      </div>
    </motion.div>
  );
}