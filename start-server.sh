#!/bin/bash
cd /home/z/my-project
unset DATABASE_URL DIRECT_URL 2>/dev/null
exec bun run dev