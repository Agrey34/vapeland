// ─── Role Definitions ────────────────────────────────────────────────────────

export type Role = "super_admin" | "admin" | "editor" | "viewer";

export const ROLES: { value: Role; label: string; description: string }[] = [
  { value: "super_admin", label: "Super Admin", description: "Full access including user management" },
  { value: "admin", label: "Admin", description: "Full access to all resources" },
  { value: "editor", label: "Editor", description: "Can create/edit products and categories" },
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
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS][keyof typeof PERMISSIONS.dashboard];

// ─── Role-Permission Mapping ─────────────────────────────────────────────────

export function getPermissionsForRole(role: Role): string[] {
  const allPerms = Object.values(PERMISSIONS)
    .flatMap((group) => Object.values(group));

  switch (role) {
    case "super_admin":
      return allPerms;
    case "admin":
      return allPerms.filter((p: string) => !p.startsWith("users:"));
    case "editor":
      return allPerms.filter((p: string) =>
        p.startsWith("dashboard:") ||
        p.startsWith("products:") ||
        p.startsWith("categories:") ||
        p === PERMISSIONS.orders.view ||
        p === PERMISSIONS.reviews.view
      );
    case "viewer":
      return allPerms.filter((p: string) => p.endsWith(":view"));
    case "super_admin":
      return allPerms;
    case "admin":
      return allPerms.filter((p: string) => !p.startsWith("users:"));
    case "editor":
      return allPerms.filter((p: string) =>
        p.startsWith("dashboard:") ||
        p.startsWith("products:") ||
        p.startsWith("categories:") ||
        p === PERMISSIONS.orders.view ||
        p === PERMISSIONS.reviews.view ||
        p === PERMISSIONS.auditLogs.view
      );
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
};

export function canAccessSection(role: Role, section: string): boolean {
  const perm = SECTION_PERMISSIONS[section];
  if (!perm) return false;
  return hasPermission(role, perm);
}