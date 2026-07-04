# Task 3 — shared-module

## What was done
Created `src/modules/shared/` with 5 files copied/adapted from `src/lib/`:

| Source | Destination | Notes |
|--------|------------|-------|
| `src/lib/db.ts` | `src/modules/shared/db.ts` | Exact copy |
| `src/lib/rbac.ts` | `src/modules/shared/rbac.ts` | Exact copy |
| `src/lib/auth.ts` | `src/modules/shared/auth.ts` | Imports rewritten to `@/modules/shared/*` |
| `src/lib/utils.ts` | `src/modules/shared/utils.ts` | Exact copy |
| — | `src/modules/shared/index.ts` | Barrel export of all public APIs |

## Import changes in auth.ts
- `@/lib/db` → `@/modules/shared/db`
- `@/lib/rbac` → `@/modules/shared/rbac`

## What was NOT done
- Original `src/lib/` files were NOT deleted (per instructions, that's a later task).
- No other files were updated to import from the new location yet.