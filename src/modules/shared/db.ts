import { PrismaClient } from '@prisma/client'
import { neon } from '@neondatabase/serverless'

// ─── Neon Serverless Pool (for standalone RLS queries) ──────────────────────

const sql = neon(process.env.DATABASE_URL!)

// ─── Prisma Client (pooled via Neon's PgBouncer) ────────────────────────────

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: ['query', 'error', 'warn'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db

// ─── RLS (Row-Level Security) Context ───────────────────────────────────────
//
// PostgreSQL RLS policies use session variables set via SET LOCAL.
// We provide a helper that wraps any operation in a transaction with
// the correct RLS context. This ensures that:
//   - super_admin / admin  → full access (policies allow all)
//   - editor               → can read all, but UPDATE/DELETE only own rows
//   - viewer               → read-only (mutations blocked by RBAC at app layer)
//
// Usage in route handlers:
//   const result = await withRls(auth.user, async (tx) => {
//     return tx.product.findMany({ ... })
//   })

export interface RlsContext {
  userId: string
  role: string // 'super_admin' | 'admin' | 'editor' | 'viewer'
}

/**
 * Execute a Prisma operation within a transaction that has RLS session
 * variables set. The policies in PostgreSQL will enforce row-level access
 * based on `app.current_role` and `app.current_user_id`.
 *
 * For super_admin and admin, we use `SET LOCAL app.rls_bypass = true`
 * so the policies short-circuit to ALLOW ALL.
 */
export async function withRls<T>(
  context: RlsContext,
  fn: (tx: PrismaClient) => Promise<T>
): Promise<T> {
  const isBypass = context.role === 'super_admin' || context.role === 'admin'

  return db.$transaction(async (tx) => {
    if (isBypass) {
      await tx.$executeRaw`SELECT set_config('app.current_role', ${context.role}, true)`
      await tx.$executeRaw`SELECT set_config('app.current_user_id', ${context.userId}, true)`
      await tx.$executeRaw`SELECT set_config('app.rls_bypass', 'true', true)`
    } else {
      await tx.$executeRaw`SELECT set_config('app.current_role', ${context.role}, true)`
      await tx.$executeRaw`SELECT set_config('app.current_user_id', ${context.userId}, true)`
      await tx.$executeRaw`SELECT set_config('app.rls_bypass', 'false', true)`
    }
    return fn(tx as unknown as PrismaClient)
  }, {
    maxWait: 5000,
    timeout: 10000,
  })
}

/**
 * Set RLS context without a transaction wrapper.
 * Use this when you need multiple separate queries with RLS
 * but can't wrap them all in one $transaction.
 *
 * NOTE: This uses SET (not SET LOCAL), so the variables persist
 * for the lifetime of the connection. With Neon's pooler, this
 * is connection-scoped and safe within a single request.
 */
export async function setRlsContext(
  client: PrismaClient,
  context: RlsContext
): Promise<void> {
  const isBypass = context.role === 'super_admin' || context.role === 'admin'
  await client.$executeRaw`SELECT set_config('app.current_role', ${context.role}, false)`
  await client.$executeRaw`SELECT set_config('app.current_user_id', ${context.userId}, false)`
  await client.$executeRaw`SELECT set_config('app.rls_bypass', ${isBypass ? 'true' : 'false'}, false)`
}

/**
 * Reset RLS context on a connection (clear session variables).
 * Call this at the end of a request to avoid leaking state.
 */
export async function clearRlsContext(client: PrismaClient): Promise<void> {
  await client.$executeRaw`SELECT set_config('app.current_role', '', false)`
  await client.$executeRaw`SELECT set_config('app.current_user_id', '', false)`
  await client.$executeRaw`SELECT set_config('app.rls_bypass', '', false)`
}

// ─── Direct SQL (for RLS setup, migrations, etc.) ──────────────────────────

export { sql }