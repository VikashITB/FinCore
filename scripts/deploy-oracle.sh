#!/usr/bin/env bash
set -euo pipefail
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"
COMPOSE_FILE="docker-compose.production.yml"
ENV_FILE=".env.production"
command -v docker >/dev/null 2>&1 || { echo "Docker is required." >&2; exit 1; }
docker compose version >/dev/null 2>&1 || { echo "Docker Compose v2 is required." >&2; exit 1; }
[[ -f "$ENV_FILE" ]] || { echo "Create $ENV_FILE from .env.production.example and replace all CHANGE_ME values." >&2; exit 1; }
if grep -Eq 'CHANGE_ME|wallet\.example\.com' "$ENV_FILE"; then echo "$ENV_FILE still contains placeholders." >&2; exit 1; fi
grep -q '^DOMAIN=' "$ENV_FILE" || { echo "DOMAIN is required." >&2; exit 1; }
docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" config >/dev/null
docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" up -d --build
"$ROOT_DIR/scripts/migrate-production.sh"
attempt=1
while [[ "$attempt" -le 30 ]]; do
  if docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" exec -T api wget -qO- http://localhost:4000/health >/dev/null 2>&1; then
    echo "FinCore API is healthy."
    docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" ps
    exit 0
  fi
  sleep 2
  attempt=$((attempt+1))
done
echo "API health check failed; inspect production API logs." >&2
exit 1
