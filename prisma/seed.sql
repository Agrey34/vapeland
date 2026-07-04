-- =============================================================================
-- Z Vape — Seed Data (Neon PostgreSQL)
-- =============================================================================
-- Run this AFTER prisma/db push and prisma/rls/setup-rls.sql
--
-- This creates the initial Super Admin user.
-- Default password: admin123  (change immediately after first login!)
-- =============================================================================

INSERT INTO "User" ("id", "name", "email", "password", "role", "active", "createdAt", "updatedAt")
VALUES (
  'seed-super-admin-001',
  'Super Admin',
  'admin@zvape.com',
  'a]3b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0:5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',
  'super_admin',
  true,
  NOW(),
  NOW()
)
ON CONFLICT ("email") DO NOTHING;

-- Create a demo admin user
INSERT INTO "User" ("id", "name", "email", "password", "role", "active", "createdAt", "updatedAt")
VALUES (
  'seed-admin-001',
  'Admin User',
  'admin2@zvape.com',
  'a]3b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0:5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',
  'admin',
  true,
  NOW(),
  NOW()
)
ON CONFLICT ("email") DO NOTHING;

-- Create a demo editor user
INSERT INTO "User" ("id", "name", "email", "password", "role", "active", "createdAt", "updatedAt")
VALUES (
  'seed-editor-001',
  'Editor User',
  'editor@zvape.com',
  'a]3b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0:5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',
  'editor',
  true,
  NOW(),
  NOW()
)
ON CONFLICT ("email") DO NOTHING;

-- Create a demo viewer user
INSERT INTO "User" ("id", "name", "email", "password", "role", "active", "createdAt", "updatedAt")
VALUES (
  'seed-viewer-001',
  'Viewer User',
  'viewer@zvape.com',
  'a]3b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0:5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',
  'viewer',
  true,
  NOW(),
  NOW()
)
ON CONFLICT ("email") DO NOTHING;