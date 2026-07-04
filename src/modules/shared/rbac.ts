// ─── Role Definitions ────────────────────────────────────────────────────────

export type Role = "super_admin" | "admin" | "editor" | "viewer";

export const ROLES: { value: Role; label: string; description: string }[] = [
  { value: "super_admin", label: "Super Admin", description: "Full access including user management and audit logs" },
  { value: "admin", label: "Admin", description: "Full access to all resources and audit logs" },
  { value: "editor", label: "Editor", description: "Can create/edit own products and categories, view audit logs" },
  { value: "viewer", label: "Viewer", description: "Read-only access to all sections" },
];

// ─── Permission Definitions ──────────────────────────────────────────────────

export const PERMISSIONS = {
  dashboard: { view: "dashboard:view" },
  products: { view: "products:view", create: "products:create", edit: "products:edit", delete: "products:delete" },
  categories: { view: "categories:view", create: "categories:create", edit: "categories:edit", delete: "categories:delete" },
  orders: { view: "orders:view", edit: "orders:edit" },
  reviews: { view: "reviews:view", delete: "reviews:delete" },
  users: { view: "users:view", create: "users:create", edit: "users:edit", delete: "users:delete" },
  auditLogs: { view: "audit_logs:view" },
  security: { view: "security:view" },
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS][keyof typeof PERMISSIONS.dashboard];

// ─── Role-Permission Mapping ─────────────────────────────────────────────────

export function getPermissionsForRole(role: Role): string[] {
  const allPerms = Object.values(PERMISSIONS)
    .flatMap((group) => Object.values(group));

  switch (role) {
    case "super_admin":
      // Full access to everything
      return allPerms;

    case "admin":
      // All except user management (only super_admin can manage users)
      return allPerms.filter((p: string) => !p.startsWith("users:"));

    case "editor":
      // Dashboard, Products (all), Categories (all), Orders (view), Reviews (view), Audit Logs (view)
      return allPerms.filter((p: string) =>
        p.startsWith("dashboard:") ||
        p.startsWith("products:") ||
        p.startsWith("categories:") ||
        p === PERMISSIONS.orders.view ||
        p === PERMISSIONS.reviews.view ||
        p === PERMISSIONS.auditLogs.view
      );

    case "viewer":
      // Read-only access to all sections
      return allPerms.filter((p: string) => p.endsWith(":view"));

    default:
      return [];
  }
}

export function hasPermission(role: Role, permission: string): boolean {
  const perms = getPermissionsForRole(role);
  return perms.includes(permission);
}

export function hasAnyPermission(role: Role, permissions: string[]): boolean {
  return permissions.some((p) => hasPermission(role, p));
}

// ─── Section Permission Requirements ─────────────────────────────────────────

export const SECTION_PERMISSIONS: Record<string, Permission> = {
  dashboard: PERMISSIONS.dashboard.view,
  products: PERMISSIONS.products.view,
  categories: PERMISSIONS.categories.view,
  orders: PERMISSIONS.orders.view,
  reviews: PERMISSIONS.reviews.view,
  users: PERMISSIONS.users.view,
  "audit-logs": PERMISSIONS.auditLogs.view,
  security: PERMISSIONS.security.view,
};

export function canAccessSection(role: Role, section: string): boolean {
  const perm = SECTION_PERMISSIONS[section];
  if (!perm) return false;
  return hasPermission(role, perm);
}

// ─── RLS Role Descriptions ──────────────────────────────────────────────────
// These map application roles to PostgreSQL RLS behavior.

export const RLS_ROLE_DESCRIPTIONS: Record<Role, {
  canRead: string;
  canWrite: string;
  rowLevelRestriction: string;
}> = {
  super_admin: {
    canRead: "All tables",
    canWrite: "All tables (full CRUD)",
    rowLevelRestriction: "None — bypasses all RLS policies",
  },
  admin: {
    canRead: "All tables",
    canWrite: "All tables except User management",
    rowLevelRestriction: "None — bypasses all RLS policies",
  },
  editor: {
    canRead: "All tables (read-only for Orders, Reviews, Users)",
    canWrite: "Own Products and Categories only",
    rowLevelRestriction: "UPDATE/DELETE restricted to rows where createdById = self",
  },
  viewer: {
    canRead: "All tables (read-only)",
    canWrite: "None — all mutations blocked by RBAC",
    rowLevelRestriction: "N/A — no write access",
  },
};