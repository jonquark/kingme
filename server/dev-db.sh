#!/bin/sh
# Start (or stop) a local dev PostgreSQL cluster for KingMe and apply the schema.
# Usage: dev-db.sh [stop]
# The cluster lives in /tmp/kingme-pg (throwaway dev data, persists across
# stops); on Clever Cloud the same schema.sql is applied to the shared
# instance, schema `kingme`.
set -eu

PGDIR=/tmp/kingme-pg
PORT=5433

if [ "${1:-}" = "stop" ]; then
  pg_ctl -D "$PGDIR/data" stop
  exit 0
fi

if [ ! -d "$PGDIR/data" ]; then
  mkdir -p "$PGDIR"
  initdb -D "$PGDIR/data" -U "$(id -un)" --auth=trust >/dev/null
fi

if ! pg_ctl -D "$PGDIR/data" status >/dev/null 2>&1; then
  pg_ctl -D "$PGDIR/data" -l "$PGDIR/log" -o "-p $PORT -k $PGDIR" start
  sleep 1
fi

psql -h "$PGDIR" -p "$PORT" -U "$(id -un)" -d postgres \
  -c "SELECT 1 FROM pg_database WHERE datname='kingme'" -tA | grep -q 1 || \
  psql -h "$PGDIR" -p "$PORT" -U "$(id -un)" -d postgres -c "CREATE DATABASE kingme"

psql -h "$PGDIR" -p "$PORT" -U "$(id -un)" -d kingme -f "$(dirname "$0")/schema.sql"

echo "Dev database ready: host=$PGDIR port=$PORT user=$(id -un) dbname=kingme"
