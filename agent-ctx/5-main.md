# Task 5 — Admin Module Extraction

## Files Created (21 total)

### Types & Client
- `src/modules/admin/types.ts` — 8 interfaces: AdminStats, AdminProduct, AdminCategory, AdminOrderItem, AdminOrder, AdminReview, AdminUser, AiFilledProduct
- `src/modules/admin/api-client.ts` — All fetch functions from admin-api.ts with imports pointing to `./types`
- `src/modules/admin/index.ts` — Barrel export

### Services (7 files)
- `src/modules/admin/services/stats.service.ts` — `getDashboardStats()`
- `src/modules/admin/services/product.service.ts` — `getAdminProducts`, `getAdminProductById`, `createProduct`, `updateProduct`, `deleteProduct`
- `src/modules/admin/services/category.service.ts` — `getAdminCategories`, `createCategory`, `updateCategory`, `deleteCategory`
- `src/modules/admin/services/order.service.ts` — `getAdminOrders`, `getAdminOrderById`, `updateOrderStatus`
- `src/modules/admin/services/review.service.ts` — `getAdminReviews`, `deleteReview`
- `src/modules/admin/services/user.service.ts` — `getAdminUsers`, `getAdminUserById`, `createUser`, `updateUser`, `deleteUser`
- `src/modules/admin/services/ai-fill.service.ts` — `aiFillProductFromImage`

### Components (11 files)
- `src/modules/admin/components/AdminLayout.tsx`
- `src/modules/admin/components/DashboardView.tsx`
- `src/modules/admin/components/ProductManager.tsx`
- `src/modules/admin/components/ProductFormDialog.tsx`
- `src/modules/admin/components/CategoryManager.tsx`
- `src/modules/admin/components/CategoryFormDialog.tsx`
- `src/modules/admin/components/OrderManager.tsx`
- `src/modules/admin/components/ReviewManager.tsx`
- `src/modules/admin/components/UserManager.tsx`
- `src/modules/admin/components/UserFormDialog.tsx`
- `src/modules/admin/components/LoginDialog.tsx`

## Import Changes in Components
- `@/lib/admin-api` (types) → `@/modules/admin/types`
- `@/lib/admin-api` (functions) → `@/modules/admin/api-client`
- `@/store/shop-store`, `@/lib/rbac` kept as-is

## Lint Result
- 0 errors, 4 warnings (pre-existing React Hook Form watch() incompatibility)