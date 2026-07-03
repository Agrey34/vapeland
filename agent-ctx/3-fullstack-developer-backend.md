---
Task ID: 3
Agent: full-stack-developer (backend)
Task: Create all auth & user management API routes and add auth middleware to all existing admin API routes

Work Log:
- Created 3 auth API routes:
  - POST /api/auth/login — Validates email/password, generates token, returns user with permissions
  - POST /api/auth/logout — Clears token on user record
  - GET /api/auth/me — Returns current authenticated user with permissions
- Created 2 user management API route files:
  - GET+POST /api/admin/users — List users (paginated, no passwords) / Create user (hash password, validate role)
  - GET+PUT+DELETE /api/admin/users/[id] — Get user / Update user (prevent self role/active change) / Delete user (prevent self-delete, clear token first)
- Added auth middleware (requireAuth + PERMISSIONS) to all 8 existing admin API routes:
  - /api/admin/stats — GET: dashboard:view
  - /api/admin/products — GET: products:view, POST: products:create
  - /api/admin/products/[id] — GET: products:view, PUT: products:edit, DELETE: products:delete
  - /api/admin/categories — GET: categories:view, POST: categories:create
  - /api/admin/categories/[id] — PUT: categories:edit, DELETE: categories:delete
  - /api/admin/orders — GET: orders:view
  - /api/admin/orders/[id] — GET: orders:view, PUT: orders:edit
  - /api/admin/reviews — GET: reviews:view, DELETE: reviews:delete
- Updated /api/seed to add default super_admin user (admin@zvape.com / admin123) via idempotent upsert
- Created admin user directly in database via Prisma script (dev server had cached old client)
- Fixed pre-existing lint error in page.tsx: replaced synchronous setState in useEffect with ref-based guard
- All routes: wrapped handlers in try/catch, use PERMISSIONS constants from @/lib/rbac

Stage Summary:
- 5 new API route files created (auth/login, auth/logout, auth/me, admin/users, admin/users/[id])
- 8 existing admin API route files updated with auth middleware
- 1 seed route updated with admin user seeding
- 1 frontend file fix (page.tsx lint error)
- Lint: 0 errors, 3 pre-existing warnings (React Hook Form watch() incompatibility)
- Admin user seeded: admin@zvape.com with super_admin role