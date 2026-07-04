#!/bin/bash
cd /home/z/my-project

# Override container's stale DATABASE_URL with the Neon PostgreSQL URL from .env
export DATABASE_URL="postgresql://neondb_owner:npg_ENgK18UrIqRv@ep-wispy-meadow-ahv3q12n-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require"
export DIRECT_URL="postgresql://neondb_owner:npg_ENgK18UrIqRv@ep-wispy-meadow-ahv3q12n.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require"

exec bun run dev