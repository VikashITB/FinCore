#!/usr/bin/env bash
set -euo pipefail
COMPOSE_FILE="${COMPOSE_FILE:-docker-compose.production.yml}"
ENV_FILE="${ENV_FILE:-.env.production}"
[[ -f "$ENV_FILE" ]] || { echo "Missing $ENV_FILE; copy .env.production.example and replace placeholders." >&2; exit 1; }
docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" exec -T postgres psql -v ON_ERROR_STOP=1 -U "${POSTGRES_USER:-fincore}" -d "${POSTGRES_DB:-fincore}" < infra/postgres/001_initial.sql
docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" exec -T postgres psql -v ON_ERROR_STOP=1 -U "${POSTGRES_USER:-fincore}" -d "${POSTGRES_DB:-fincore}" < infra/postgres/003_financial_api.sql
docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" exec -T postgres psql -v ON_ERROR_STOP=1 -U "${POSTGRES_USER:-fincore}" -d "${POSTGRES_DB:-fincore}" < infra/postgres/004_identity_integrations.sql
