---
Task ID: 1
Agent: Main
Task: Migrate from SQLite to Neon PostgreSQL with RLS and RBAC

Work Log:
- Read entire project structure: Prisma schema, auth, rbac, db, admin services, API routes, storefront services
- Updated Prisma schema: changed provider from sqlite to postgresql, added directUrl for migrations
- Added createdById field to Product and Category models with User relations for RLS ownership tracking
- Installed @neondatabase/serverless package for Neon connection
- Updated .env with Neon PostgreSQL connection string template (pooled + direct)
- Rewrote db.ts: added Neon serverless pool, withRls() transaction helper, setRlsContext(), clearRlsContext()
- Created prisma/rls/setup-rls.sql with comprehensive PostgreSQL RLS policies:
  - Helper functions: rls_bypass_check(), current_user_id(), current_role()
  - Product: SELECT all, INSERT/UPDATE/DELETE with ownership for editors, bypass for admin/super_admin
  - Category: same pattern as Product
  - Order: SELECT all, INSERT all (anonymous checkout), UPDATE bypass only
  - User: SELECT all (for auth lookup), INSERT/DELETE bypass, UPDATE bypass + self
  - AuditLog: SELECT bypass, INSERT always
  - CartItem/Review/OrderItem: no RLS (public data)
- Updated auth.ts: requireAuth() now calls setRlsContext() after validating token
- Updated login route: sets RLS context before updating user token
- Updated product.service.ts: createProduct() accepts createdById parameter
- Updated category.service.ts: createCategory() accepts createdById parameter
- Updated products POST route: passes auth.user.id to createProduct
- Updated categories POST route: passes auth.user.id to createCategory
- Fixed rbac.ts: removed duplicate switch cases, added RLS_ROLE_DESCRIPTIONS
- Created prisma/setup.ts: one-command database setup script (push schema + RLS + seed)
- Created prisma/seed.sql: SQL seed template (not used directly, setup.ts handles it)
- Added db:setup script to package.json
- Ran prisma generate successfully
- Ran lint: 0 errors, 2 pre-existing warnings

Stage Summary:
- Complete migration from SQLite to Neon PostgreSQL
- PostgreSQL native Row-Level Security (RLS) policies on Product, Category, Order, User, AuditLog
- RLS context automatically set by requireAuth() on every authenticated request
- Editors restricted to their own created Products/Categories at DB level
- Super admin and admin bypass all RLS policies
- Setup script: `bun run db:setup` (push schema + apply RLS + seed users)
- User needs to provide Neon DATABASE_URL and DIRECT_URL in .env

---
Task ID: 2
Agent: Main
Task: Implement security features — session timeout, security headers, rate limiting, security policy view

Work Log:
- Added to User model: tokenExpiresAt, lastLoginAt, loginCount, failedAttempts, lockedUntil
- Updated auth.ts: SESSION_TIMEOUT_MS (24h), MAX_FAILED_ATTEMPTS (5), LOCKOUT_DURATION_MS (30min)
- requireAuth() now checks tokenExpiresAt and returns SESSION_EXPIRED with auto-token-clearing
- requireAuth() checks lockedUntil and returns 423 ACCOUNT_LOCKED
- Error codes added to all auth error responses (TOKEN_INVALID, AUTH_REQUIRED, SESSION_EXPIRED, etc.)
- Rewrote login route with:
  - In-memory IP-based rate limiter (5 attempts / 15 min window)
  - DB-level account lockout (5 failed attempts → 30 min lock)
  - Session timeout (tokenExpiresAt set to 24h from now)
  - Login tracking (lastLoginAt, loginCount, failedAttempts reset on success)
  - remainingAttempts countdown in 401 responses
  - 429 Too Many Requests with Retry-After header
  - 423 Locked status code
- Created src/middleware.ts: Security headers middleware
  - Content-Security-Policy (script-src, style-src, img-src, connect-src, etc.)
  - X-Frame-Options: DENY (clickjacking prevention)
  - X-Content-Type-Options: nosniff (MIME sniffing prevention)
  - Referrer-Policy: strict-origin-when-cross-origin
  - Permissions-Policy (camera, microphone, geolocation, etc. all blocked)
  - Strict-Transport-Security (production only, 1-year max-age + preload)
  - X-DNS-Prefetch-Control: on
  - X-Powered-By: "Z Vape" (hides Next.js)
- Updated admin API client: auto-logout on SESSION_EXPIRED, TOKEN_INVALID, AUTH_REQUIRED
- Created src/app/api/admin/security/route.ts: Security status API endpoint
- Created src/modules/admin/components/SecurityPolicyView.tsx: Admin Security & Compliance dashboard
- Added "security" to AdminSection type, RBAC permissions, section permissions, nav items, page router
- Fixed package.json trailing comma that broke prisma generate
- Regenerated Prisma client with new User fields
- Lint: 0 errors, 2 pre-existing warnings

Stage Summary:
- Automatic session timeout: 24-hour token expiry with auto-cleanup on expiry
- Account lockout: 5 failed attempts → 30-min IP-level + DB-level lockout
- Security headers: CSP, X-Frame-Options, HSTS, X-Content-Type-Options, Referrer-Policy, Permissions-Policy
- Rate limiting: IP-based, 5 attempts per 15-minute window
- Security & Compliance admin panel showing real-time security posture
- Secure backups: Neon built-in (point-in-time recovery, branching)
- Audit trail: Every admin action logged with IP, user agent, changes
