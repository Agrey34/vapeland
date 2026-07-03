# Task ID: 5 - Frontend Auth Components & Permission Guards

## Work Record

### Files Created (3)
1. `/src/components/admin/LoginDialog.tsx` — Login dialog with form validation
2. `/src/components/admin/UserFormDialog.tsx` — User create/edit form dialog
3. `/src/components/admin/UserManager.tsx` — User management table with CRUD

### Files Modified (7)
1. `/src/store/shop-store.ts` — Added auth state (AuthUser, currentUser, authToken, login, logout)
2. `/src/lib/admin-api.ts` — Auth token injection, auth & user CRUD functions
3. `/src/components/admin/AdminLayout.tsx` — Permission-based nav, user menu, mobile user info
4. `/src/app/page.tsx` — Auth gate, session restoration, LoginDialog integration
5. `/src/components/admin/ProductManager.tsx` — Permission guards (create/edit/delete)
6. `/src/components/admin/CategoryManager.tsx` — Permission guards (create/edit/delete)
7. `/src/components/admin/OrderManager.tsx` — Permission guard (orders:edit for status updates)
8. `/src/components/admin/ReviewManager.tsx` — Permission guard (reviews:delete)

### Key Decisions
- Auth token restored from localStorage on store creation, but user fetched from /api/auth/me
- LoginDialog auto-opens when entering admin view without auth
- Closing login dialog without logging in returns to storefront
- adminFetch auto-attaches Bearer token from Zustand state
- loginAdmin uses plain fetch (no token yet), then stores result in Zustand
- All existing admin components use `currentUser?.permissions ?? []` pattern for permission checks