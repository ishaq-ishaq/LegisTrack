#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

RUN_SEED=false

for arg in "$@"; do
  case "$arg" in
    --seed)
      RUN_SEED=true
      ;;
    -h|--help)
      echo "Usage: ./run-app.sh [--seed]"
      echo
      echo "Starts PostgreSQL, the API, public web, and admin app."
      echo "  --seed   Run the database seed before starting services."
      exit 0
      ;;
    *)
      echo "Unknown option: $arg"
      echo "Usage: ./run-app.sh [--seed]"
      exit 1
      ;;
  esac
done

if [ ! -f ".env" ]; then
  cp ".env.example" ".env"
  echo "Created .env from .env.example"
fi

set -a
# shellcheck disable=SC1091
source ".env"
set +a

stop_port_listener() {
  local port="$1"

  if command -v lsof >/dev/null 2>&1; then
    local pids=""
    local pids_to_kill=""
    local pid=""
    local parent=""
    local parent_cmd=""

    pids="$(lsof -tiTCP:"$port" -sTCP:LISTEN 2>/dev/null || true)"

    if [ -n "$pids" ]; then
      echo "Stopping existing listener on port $port..."

      for pid in $pids; do
        pids_to_kill="$pids_to_kill $pid"

        parent="$(ps -o ppid= -p "$pid" 2>/dev/null | tr -d ' ' || true)"
        if [ -n "$parent" ] && [ "$parent" != "1" ] && [ "$parent" != "$$" ]; then
          parent_cmd="$(ps -o command= -p "$parent" 2>/dev/null || true)"
          case "$parent_cmd" in
            *"npm run dev"*|*"nest start"*|*"next dev"*|*"next-server"*|*"node_modules/.bin/next"*|*"node_modules/.bin/nest"*)
              pids_to_kill="$pids_to_kill $parent"
              ;;
          esac
        fi
      done

      # Include direct children of the matched listener/parent processes.
      for pid in $pids_to_kill; do
        if command -v pgrep >/dev/null 2>&1; then
          pids_to_kill="$pids_to_kill $(pgrep -P "$pid" 2>/dev/null || true)"
        fi
      done

      # shellcheck disable=SC2086
      kill $pids_to_kill 2>/dev/null || true

      for _ in {1..20}; do
        sleep 0.25
        if [ -z "$(lsof -tiTCP:"$port" -sTCP:LISTEN 2>/dev/null || true)" ]; then
          return
        fi
      done

      echo "Port $port is still busy; forcing remaining listener to stop..."
      # shellcheck disable=SC2046
      kill -9 $(lsof -tiTCP:"$port" -sTCP:LISTEN 2>/dev/null || true) 2>/dev/null || true

      for _ in {1..20}; do
        sleep 0.25
        if [ -z "$(lsof -tiTCP:"$port" -sTCP:LISTEN 2>/dev/null || true)" ]; then
          return
        fi
      done

      echo "Port $port could not be freed."
      exit 1
    fi
  fi
}

SERVICE_PIDS=()

cleanup_services() {
  if [ "${#SERVICE_PIDS[@]}" -gt 0 ]; then
    echo
    echo "Stopping LegisTrack services..."
    for pid in "${SERVICE_PIDS[@]}"; do
      if kill -0 "$pid" 2>/dev/null; then
        kill "$pid" 2>/dev/null || true
      fi
    done
  fi
}

start_service() {
  local name="$1"
  shift

  echo "Starting $name..."
  "$@" &
  local pid="$!"
  SERVICE_PIDS+=("$pid")
  echo "$name PID: $pid"
}

if [ ! -d "node_modules" ]; then
  echo "Installing dependencies..."
  npm install --legacy-peer-deps
fi

echo "Generating Prisma client..."
npm run prisma:generate -w apps/api

if command -v docker >/dev/null 2>&1; then
  echo "Starting PostgreSQL with Docker Compose..."
  docker compose up -d postgres
else
  echo "Docker is not installed or not available in PATH."
  echo "Start PostgreSQL manually, then re-run this script."
  exit 1
fi

echo "Waiting for PostgreSQL..."
for attempt in {1..30}; do
  if docker compose exec -T postgres pg_isready -U legistrack -d legistrack >/dev/null 2>&1; then
    break
  fi

  if [ "$attempt" -eq 30 ]; then
    echo "PostgreSQL did not become ready in time."
    exit 1
  fi

  sleep 2
done

echo "Preparing database schema..."
schema_exists="$(
  docker compose exec -T postgres psql -U legistrack -d legistrack -tAc "select to_regclass('public.\"User\"') is not null;"
)"

if [ "$schema_exists" = "t" ]; then
  echo "Database schema already exists."
  echo "Applying pending migrations..."
  npm run db:deploy
else
  if npm run db:migrate; then
    echo "Database migration completed."
  else
    echo "Prisma migrate failed; applying generated SQL directly through PostgreSQL."
    npx prisma migrate diff \
      --from-empty \
      --to-schema-datamodel apps/api/prisma/schema.prisma \
      --script > /tmp/legistrack_schema.sql
    docker compose exec -T postgres psql -U legistrack -d legistrack < /tmp/legistrack_schema.sql
  fi
fi

if [ "$RUN_SEED" = true ]; then
  echo "Seeding database..."
  npm run db:seed
  echo "Rebuilding public search index..."
  npm run search:reindex -w apps/api
else
  echo "Skipping database seed. Run ./run-app.sh --seed when you want to seed sample/reference data."
fi

search_index_count="$(
  docker compose exec -T postgres psql -U legistrack -d legistrack -tAc "select coalesce((select count(*) from public.\"PublicSearchRecord\"), 0);" 2>/dev/null || echo "0"
)"
if [ "${search_index_count//[[:space:]]/}" = "0" ]; then
  echo "Public search index is empty; rebuilding..."
  npm run search:reindex -w apps/api
fi

stop_port_listener 3000
stop_port_listener 3001
stop_port_listener 4000

echo "Clearing Next.js development caches..."
rm -rf apps/web/.next
rm -rf apps/web/.next-build
rm -rf apps/admin/.next
rm -rf apps/admin/.next-build

# Final port cleanup in case a watcher respawned while setup was running.
stop_port_listener 3000
stop_port_listener 3001
stop_port_listener 4000

echo "Starting Katsina LegisTrack..."
echo
echo "Press Ctrl+C to stop all services."

trap cleanup_services EXIT INT TERM

start_service "API" npm run dev -w apps/api
start_service "Public web" npm run dev -w apps/web
start_service "Admin app" npm run dev -w apps/admin

echo
echo "============================================================"
echo "Katsina LegisTrack is running"
echo "============================================================"
echo "Public Web:  http://localhost:3000"
echo "Admin App:   http://localhost:3001"
echo "API Server:  http://localhost:4000"
echo "============================================================"
echo

wait "${SERVICE_PIDS[@]}"
