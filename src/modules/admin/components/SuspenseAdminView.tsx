"use client";

import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import DashboardView from "./DashboardView";
import ProductManager from "./ProductManager";
import CategoryManager from "./CategoryManager";
import OrderManager from "./OrderManager";
import ReviewManager from "./ReviewManager";
import UserManager from "./UserManager";
import AuditLogView from "./AuditLogView";
import SecurityPolicyView from "./SecurityPolicyView";

// ─── Skeleton Fallback ──────────────────────────────────────────────────────

function AdminSectionSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-72" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28 w-full rounded-lg" />
        ))}
      </div>
      <Skeleton className="h-64 w-full rounded-lg" />
      <Skeleton className="h-48 w-full rounded-lg" />
    </div>
  );
}

// ─── Suspense Admin Router ───────────────────────────────────────────────────

export function SuspenseAdminView({ section }: { section: string }) {
  const component = (() => {
    switch (section) {
      case "dashboard": return <DashboardView />;
      case "products": return <ProductManager />;
      case "categories": return <CategoryManager />;
      case "orders": return <OrderManager />;
      case "reviews": return <ReviewManager />;
      case "users": return <UserManager />;
      case "audit-logs": return <AuditLogView />;
      case "security": return <SecurityPolicyView />;
      default: return <DashboardView />;
    }
  })();

  return (
    <Suspense fallback={<AdminSectionSkeleton />}>
      {component}
    </Suspense>
  );
}