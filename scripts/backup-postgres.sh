#!/usr/bin/env bash
set -euo pipefail
umask 077
COMPOSE_FILE="${COMPOSE_FILE:-docker-compose.production.yml}"
ENV_FILE="${ENV_FILE:-.env.production}"
BACKUP_DIR="${BACKUP_DIR:-/var/backups/fincore}"
PASSPHRASE_FILE="${BACKUP_ENCRYPTION_KEY_FILE:-/etc/fincore/backup-passphrase}"
RETENTION_DAYS="${BACKUP_RETENTION_DAYS:-14}"
mkdir -p "$BACKUP_DIR"
[[ -f "$ENV_FILE" ]] || { echo "Missing $ENV_FILE" >&2; exit 1; }
[[ -s "$PASSPHRASE_FILE" ]] || { echo "Missing non-empty encryption key file: $PASSPHRASE_FILE" >&2; exit 1; }
command -v gpg >/dev/null 2>&1 || { echo "gpg is required" >&2; exit 1; }
tmp_dump="$(mktemp)"; trap 'rm -f "$tmp_dump"' EXIT
stamp="$(date -u +%Y%m%dT%H%M%SZ)"
encrypted="$BACKUP_DIR/fincore-$stamp.dump.gpg"
docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" exec -T postgres pg_dump -Fc -U "${POSTGRES_USER:-fincore}" -d "${POSTGRES_DB:-fincore}" > "$tmp_dump"
gpg --batch --yes --pinentry-mode loopback --passphrase-file "$PASSPHRASE_FILE" --symmetric --cipher-algo AES256 --output "$encrypted" "$tmp_dump"
find "$BACKUP_DIR" -type f -name 'fincore-*.dump.gpg' -mtime "+$RETENTION_DAYS" -delete
echo "Encrypted backup created: $encrypted"
