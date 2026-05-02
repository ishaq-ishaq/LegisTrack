#!/usr/bin/env bash
set -euo pipefail

timestamp="$(date +%Y%m%d_%H%M%S)"
mkdir -p backups
docker compose exec -T postgres pg_dump -U legistrack legistrack > "backups/legistrack_${timestamp}.sql"
