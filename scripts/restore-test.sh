#!/usr/bin/env bash
set -euo pipefail
umask 077
BACKUP="${1:-}"
COMPOSE_FILE="${COMPOSE_FILE:-docker-compose.production.yml}"
ENV_FILE="${ENV_FILE:-.env.production}"
PASSPHRASE_FILE="${BACKUP_ENCRYPTION_KEY_FILE:-/etc/fincore/backup-passphrase}"
[[ -n "$BACKUP" && -f "$BACKUP" ]] || { echo "Usage: $0 /path/to/fincore-*.dump.gpg" >&2; exit 1; }
[[ -s "$PASSPHRASE_FILE" ]] || { echo "Missing non-empty encryption key file: $PASSPHRASE_FILE" >&2; exit 1; }
tmp_dump="$(mktemp)"
test_db="fincore_restore_test_$(date -u +%Y%m%d%H%M%S)"
test_db_created=0
cleanup(){
  local exit_code=$?
  rm -f "$tmp_dump" || true
  if [[ "$test_db_created" -eq 1 ]]; then
    docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" exec -T postgres psql -v ON_ERROR_STOP=1 -U "${POSTGRES_USER:-fincore}" -d postgres -c "DROP DATABASE IF EXISTS \"$test_db\"" >/dev/null || true
  fi
  exit "$exit_code"
}
trap cleanup EXIT
gpg --batch --yes --pinentry-mode loopback --passphrase-file "$PASSPHRASE_FILE" --decrypt --output "$tmp_dump" "$BACKUP"
docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" exec -T postgres createdb -U "${POSTGRES_USER:-fincore}" "$test_db"
test_db_created=1
docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" exec -T postgres pg_restore --exit-on-error -U "${POSTGRES_USER:-fincore}" -d "$test_db" < "$tmp_dump"
docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" exec -T postgres psql -v ON_ERROR_STOP=1 -U "${POSTGRES_USER:-fincore}" -d "$test_db" -c "SELECT count(*) AS users FROM users; SELECT count(*) AS wallets FROM wallets; SELECT count(*) AS ledger_entries FROM ledger_entries;"
echo "Restore verification passed in isolated database $test_db; production database was not modified."
