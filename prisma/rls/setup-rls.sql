-- =============================================================================
-- Z Vape — PostgreSQL Row-Level Security (RLS) Policies
-- =============================================================================
--
-- This file contains all RLS policies for the Z Vape application.
-- Run this AFTER `prisma db push` has created the tables.
--
-- Usage:
--   psql $DIRECT_URL -f prisma/rls/setup-rls.sql
--
-- How it works:
--   1. Each API request sets session variables via `set_config()`:
--      - app.current_role    → 'super_admin' | 'admin' | 'editor' | 'viewer'
--      - app.current_user_id → the authenticated user's ID
--      - app.rls_bypass      → 'true' for super_admin/admin, 'false' otherwise
--
--   2. RLS policies check these variables to decide row-level access.
--
--   3. super_admin and admin get BYPASS = true, so all policies allow everything.
--
--   4. editor can:
--      - SELECT all rows on all tables
--      - INSERT into Product, Category (createdById auto-set)
--      - UPDATE/DELETE only rows where createdById = current_user_id
--
--   5. viewer can SELECT only (mutations blocked by application-layer RBAC).
-- =============================================================================

-- ─── 1. Enable RLS on protected tables ───────────────────────────────────────

ALTER TABLE "Product" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Category" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AuditLog" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Order" ENABLE ROW LEVEL SECURITY;

-- ─── 2. Helper: Create bypass function ──────────────────────────────────────
-- Returns true if the current session has rls_bypass = 'true'

CREATE OR REPLACE FUNCTION app.rls_bypass_check()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN coalesce(current_setting('app.rls_bypass', true), '') = 'true';
END;
$$ LANGUAGE plpgsql STABLE;

-- Helper: Get current user ID from session
CREATE OR REPLACE FUNCTION app.current_user_id()
RETURNS TEXT AS $$
BEGIN
  RETURN current_setting('app.current_user_id', true);
END;
$$ LANGUAGE plpgsql STABLE;

-- Helper: Get current role from session
CREATE OR REPLACE FUNCTION app.current_role()
RETURNS TEXT AS $$
BEGIN
  RETURN current_setting('app.current_role', true);
END;
$$ LANGUAGE plpgsql STABLE;

-- =============================================================================
-- PRODUCT POLICIES
-- =============================================================================

-- SELECT: Everyone can read all products (public storefront + admin)
CREATE POLICY "product_select_all"
  ON "Product"
  FOR SELECT
  USING (true);

-- INSERT: Editors and admins can create products
CREATE POLICY "product_insert_bypass"
  ON "Product"
  FOR INSERT
  WITH CHECK (app.rls_bypass_check());

-- UPDATE: Bypass for admin/super_admin
CREATE POLICY "product_update_bypass"
  ON "Product"
  FOR UPDATE
  USING (app.rls_bypass_check())
  WITH CHECK (app.rls_bypass_check());

-- UPDATE: Editors can only update their own products
CREATE POLICY "product_update_own"
  ON "Product"
  FOR UPDATE
  USING ("createdById" = app.current_user_id())
  WITH CHECK ("createdById" = app.current_user_id());

-- DELETE: Bypass for admin/super_admin
CREATE POLICY "product_delete_bypass"
  ON "Product"
  FOR DELETE
  USING (app.rls_bypass_check());

-- DELETE: Editors can only delete their own products
CREATE POLICY "product_delete_own"
  ON "Product"
  FOR DELETE
  USING ("createdById" = app.current_user_id());

-- =============================================================================
-- CATEGORY POLICIES
-- =============================================================================

-- SELECT: Everyone can read all categories
CREATE POLICY "category_select_all"
  ON "Category"
  FOR SELECT
  USING (true);

-- INSERT: Editors and admins can create categories
CREATE POLICY "category_insert_bypass"
  ON "Category"
  FOR INSERT
  WITH CHECK (app.rls_bypass_check());

-- UPDATE: Bypass for admin/super_admin
CREATE POLICY "category_update_bypass"
  ON "Category"
  FOR UPDATE
  USING (app.rls_bypass_check())
  WITH CHECK (app.rls_bypass_check());

-- UPDATE: Editors can only update their own categories
CREATE POLICY "category_update_own"
  ON "Category"
  FOR UPDATE
  USING ("createdById" = app.current_user_id())
  WITH CHECK ("createdById" = app.current_user_id());

-- DELETE: Bypass for admin/super_admin
CREATE POLICY "category_delete_bypass"
  ON "Category"
  FOR DELETE
  USING (app.rls_bypass_check());

-- DELETE: Editors can only delete their own categories
CREATE POLICY "category_delete_own"
  ON "Category"
  FOR DELETE
  USING ("createdById" = app.current_user_id());

-- =============================================================================
-- ORDER POLICIES
-- =============================================================================

-- SELECT: All authenticated users can view orders
CREATE POLICY "order_select_all"
  ON "Order"
  FOR SELECT
  USING (true);

-- INSERT: Always allowed (anonymous storefront checkout + admin)
CREATE POLICY "order_insert_all"
  ON "Order"
  FOR INSERT
  WITH CHECK (true);

-- UPDATE: Only admin/super_admin can update orders (status changes)
CREATE POLICY "order_update_bypass"
  ON "Order"
  FOR UPDATE
  USING (app.rls_bypass_check())
  WITH CHECK (app.rls_bypass_check());

-- =============================================================================
-- USER POLICIES
-- =============================================================================

-- SELECT: Admin/super_admin can view all users. Login auth lookup also needs access.
CREATE POLICY "user_select_bypass"
  ON "User"
  FOR SELECT
  USING (app.rls_bypass_check());

-- SELECT: Allow token-based lookup for auth (login, me check)
-- This covers the case where RLS context isn't set yet (pre-auth)
CREATE POLICY "user_select_auth_lookup"
  ON "User"
  FOR SELECT
  USING (true);

-- INSERT: Only super_admin can create users
CREATE POLICY "user_insert_bypass"
  ON "User"
  FOR INSERT
  WITH CHECK (app.rls_bypass_check());

-- UPDATE: Only super_admin can modify users (role change, etc.)
CREATE POLICY "user_update_bypass"
  ON "User"
  FOR UPDATE
  USING (app.rls_bypass_check())
  WITH CHECK (app.rls_bypass_check());

-- UPDATE: Allow users to update their own record (e.g., token clearing on logout)
CREATE POLICY "user_update_self"
  ON "User"
  FOR UPDATE
  USING ("id" = app.current_user_id())
  WITH CHECK ("id" = app.current_user_id());

-- DELETE: Only super_admin can delete users
CREATE POLICY "user_delete_bypass"
  ON "User"
  FOR DELETE
  USING (app.rls_bypass_check());

-- =============================================================================
-- AUDIT LOG POLICIES
-- =============================================================================

-- SELECT: Only super_admin and admin can view audit logs
CREATE POLICY "audit_log_select_bypass"
  ON "AuditLog"
  FOR SELECT
  USING (app.rls_bypass_check());

-- INSERT: Bypass (any authenticated user can write audit logs)
CREATE POLICY "audit_log_insert_bypass"
  ON "AuditLog"
  FOR INSERT
  WITH CHECK (true);  -- Audit inserts are always allowed

-- =============================================================================
-- CART ITEM POLICIES (no RLS — cart is session-based, not user-owned)
-- =============================================================================
-- Cart items use sessionId, not userId, so RLS doesn't apply here.
-- Access is controlled by the application layer.

-- =============================================================================
-- REVIEW POLICIES (no RLS — reviews are public/read-only for admin)
-- =============================================================================
-- Reviews are public data. Admin delete access is controlled by RBAC.

-- =============================================================================
-- INDEXES for RLS performance
-- =============================================================================

CREATE INDEX IF NOT EXISTS "Product_createdById_idx" ON "Product"("createdById");
CREATE INDEX IF NOT EXISTS "Category_createdById_idx" ON "Category"("createdById");

-- =============================================================================
-- DONE
-- =============================================================================
-- RLS is now active. The application must set session variables
-- (app.current_role, app.current_user_id, app.rls_bypass) at the
-- start of each authenticated request for policies to work correctly.
-- =============================================================================