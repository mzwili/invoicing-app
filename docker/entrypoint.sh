#!/bin/sh
set -eu
echo "Applying Drizzle database schema..."
npx drizzle-kit push
echo "Starting Invoicing App..."
exec "$@"
