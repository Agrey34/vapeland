// =============================================================================
// Z Vape — Database Setup & Seed Script
// =============================================================================
//
// Usage:
//   1. Set your Neon DATABASE_URL and DIRECT_URL in .env
//   2. Run: bun run db:setup
//
// This script will:
//   a) Push the Prisma schema to Neon (creates/updates tables)
//   b) Apply RLS policies
//   c) Seed the initial users
// =============================================================================

import { PrismaClient } from "@prisma/client";
import { neon } from "@neondatabase/serverless";
import { createHash, randomBytes } from "crypto";

const prisma = new PrismaClient();
const directUrl = process.env.DIRECT_URL || process.env.DATABASE_URL;
const sql = neon(directUrl!);

// ─── Password Hashing (must match auth.ts) ────────────────────────────────

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = createHash("sha256").update(salt + password).digest("hex");
  return `${salt}:${hash}`;
}

// ─── Step 1: Push Prisma Schema ───────────────────────────────────────────

async function pushSchema() {
  console.log("📦 Step 1: Pushing Prisma schema to Neon...");
  const { execSync } = await import("child_process");
  try {
    execSync("npx prisma db push --skip-generate", { stdio: "inherit" });
    console.log("   ✅ Schema pushed successfully");
  } catch (error) {
    console.error("   ❌ Failed to push schema:", error);
    process.exit(1);
  }
}

// ─── Step 2: Apply RLS Policies ───────────────────────────────────────────

async function applyRls() {
  console.log("🔒 Step 2: Applying Row-Level Security policies...");
  const { readFileSync } = await import("fs");
  const { join } = await import("path");

  try {
    const rlsSql = readFileSync(join(process.cwd(), "prisma", "rls", "setup-rls.sql"), "utf-8");
    await sql(rlsSql);
    console.log("   ✅ RLS policies applied successfully");
  } catch (error) {
    console.error("   ❌ Failed to apply RLS:", error);
    process.exit(1);
  }
}

// ─── Step 3: Seed Users ───────────────────────────────────────────────────

async function seedUsers() {
  console.log("👤 Step 3: Seeding initial users...");

  const password = hashPassword("admin123");

  const users = [
    { id: "seed-super-admin-001", name: "Super Admin", email: "admin@zvape.com", role: "super_admin" },
    { id: "seed-admin-001", name: "Admin User", email: "admin2@zvape.com", role: "admin" },
    { id: "seed-editor-001", name: "Editor User", email: "editor@zvape.com", role: "editor" },
    { id: "seed-viewer-001", name: "Viewer User", email: "viewer@zvape.com", role: "viewer" },
  ];

  for (const u of users) {
    const existing = await prisma.user.findUnique({ where: { email: u.email } });
    if (existing) {
      console.log(`   ⏭️  Skipping ${u.email} (already exists)`);
      continue;
    }

    await prisma.user.create({
      data: {
        id: u.id,
        name: u.name,
        email: u.email,
        password,
        role: u.role,
        active: true,
      },
    });
    console.log(`   ✅ Created ${u.email} (${u.role})`);
  }
}

// ─── Main ─────────────────────────────────────────────────────────────────

async function main() {
  console.log("\n🚀 Z Vape — Database Setup\n");
  console.log(`   DATABASE_URL: ${process.env.DATABASE_URL?.substring(0, 50)}...`);
  console.log(`   DIRECT_URL:   ${process.env.DIRECT_URL?.substring(0, 50)}...\n`);

  await pushSchema();
  await applyRls();
  await seedUsers();

  console.log("\n✨ Setup complete!\n");
  console.log("Default users:");
  console.log("  ┌────────────────────┬───────────────────┬─────────────┐");
  console.log("  │ Email               │ Password          │ Role        │");
  console.log("  ├────────────────────┼───────────────────┼─────────────┤");
  console.log("  │ admin@zvape.com     │ admin123          │ super_admin │");
  console.log("  │ admin2@zvape.com    │ admin123          │ admin       │");
  console.log("  │ editor@zvape.com    │ admin123          │ editor      │");
  console.log("  │ viewer@zvape.com    │ admin123          │ viewer      │");
  console.log("  └────────────────────┴───────────────────┴─────────────┘");
  console.log("\n⚠️  Change all passwords immediately after first login!\n");

  await prisma.$disconnect();
}

main().catch((error) => {
  console.error("Setup failed:", error);
  prisma.$disconnect();
  process.exit(1);
});