// Shared Module — Cross-cutting infrastructure
// Database, authentication, authorization, utilities

export { db } from "./db";
export {
  hashPassword,
  verifyPassword,
  generateToken,
  requireAuth,
  type AuthUser,
  type AuthResult,
} from "./auth";
export {
  type Role,
  ROLES,
  PERMISSIONS,
  getPermissionsForRole,
  hasPermission,
  hasAnyPermission,
  SECTION_PERMISSIONS,
  canAccessSection,
  type Permission,
} from "./rbac";
export * from "./utils";