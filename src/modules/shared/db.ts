import { readFileSync } from 'fs'
import { resolve } from 'path'
import { PrismaClient } from '@prisma/client'

// ─── Bulletproof env loading ─────────────────────────────────────────────
// Turbopack's [app-route] runtime may not have process.env populated from
// .env at module-evaluation time.  We read the file directly so the URL
// is always available, regardless of how Next.js/Turbopack loads env vars.

function loadDatabaseUrl(): string {
  // 1) Try process.env first (works in most contexts)
  if (process.env.DATABASE_URL?.startsWith('postgresql://')) {
    return process.env.DATABASE_URL
  }

  // 2) Fallback: parse .env manually
  try {
    const envPath = resolve(process.cwd(), '.env')
    const raw = readFileSync(envPath, 'utf-8')
    for (const line of raw.split('\n')) {
      const trimmed = line.trim()
      if (trimmed.startsWith('#') || !trimmed.includes('=')) continue
      const eqIdx = trimmed.indexOf('=')
      const key = trimmed.slice(0, eqIdx).trim()
      const value = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '')
      if (key === 'DATABASE_URL' && value.startsWith('postgresql://')) {
        return value
      }
    }
  } catch {
    // .env not found — fall through to error
  }

  throw new Error(
    'DATABASE_URL is not set. Ensure your .env file contains DATABASE_URL=postgresql://...'
  )
}

const DATABASE_URL = loadDatabaseUrl()

// ─── Prisma Client (pooled via Neon's PgBouncer) ────────────────────────

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasourceUrl: DATABASE_URL,
    log: ['error', 'warn'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db

// ─── Neon Keep-Alive Warm-Up ──────────────────────────────────────────────
// Neon serverless PostgreSQL scales to zero after ~5 min of inactivity.
// A cold start adds 1-5 s latency. This interval sends a lightweight
// SELECT 1 every 4 minutes to keep the connection warm.

const WARMUP_INTERVAL = 4 * 60 * 1000 // 4 minutes

if (typeof globalThis !== 'undefined' && !globalThis.hasOwnProperty('__neonWarmup')) {
  ;(globalThis as Record<string, unknown>).__neonWarmup = true

  async function warmup() {
    try {
      await db.$queryRaw`SELECT 1`
    } catch {
      // Silently ignore — the next real request will reconnect
    }
  }

  // Only use interval (not immediate) to avoid crashing during startup
  setInterval(() => { warmup().catch(() => {}) }, WARMUP_INTERVAL)
}

// ─── Neon Serverless SQL (lazy init) ────────────────────────────────────────
// Created on first use to avoid module-evaluation failures in Turbopack.

let _sql: ReturnType<typeof import('@neondatabase/serverless')['neon']> | null = null

/** Lazy accessor for the neon SQL tagged-template function. */
export async function getSql() {
  if (!_sql) {
    const { neon } = await import('@neondatabase/serverless')
    // Use DIRECT_URL for serverless driver (bypasses PgBouncer for session features)
    const url =
      process.env.DIRECT_URL ||
      (function() {
        try {
          const envPath = resolve(process.cwd(), '.env')
          const raw = readFileSync(envPath, 'utf-8')
          for (const line of raw.split('\n')) {
            const trimmed = line.trim()
            if (trimmed.startsWith('#') || !trimmed.includes('=')) continue
            const eqIdx = trimmed.indexOf('=')
            const key = trimmed.slice(0, eqIdx).trim()
            const value = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '')
            if (key === 'DIRECT_URL') return value
          }
        } catch {}
        return DATABASE_URL
      })()
    _sql = neon(url)
  }
  return _sql
}

// ─── RLS (Row-Level Security) Context ───────────────────────────────────────

export interface RlsContext {
  userId: string
  role: string // 'super_admin' | 'admin' | 'editor' | 'viewer'
}

/**
 * Execute a Prisma operation within a transaction that has RLS session
 * variables set. The policies in PostgreSQL will enforce row-level access
 * based on `app.current_role` and `app.current_user_id`.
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
 * Uses SET (not SET LOCAL) so variables persist for the connection lifetime.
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
 */
export async function clearRlsContext(client: PrismaClient): Promise<void> {
  await client.$executeRaw`SELECT set_config('app.current_role', '', false)`
  await client.$executeRaw`SELECT set_config('app.current_user_id', '', false)`
  await client.$executeRaw`SELECT set_config('app.rls_bypass', '', false)`
}