# Oracle Cloud Always Free deployment (Ubuntu ARM64)

This is deployment preparation only. No Oracle account, VM, DNS record, certificate, cloud resource, or production deployment is included or claimed. FinCore remains an educational simulated wallet; payment, email, SMS, MFA, and risk integrations are not real financial services.

## Architecture

Only Caddy publishes host ports 80 and 443. Caddy proxies `/api/*` to Express and all other requests to Next.js. PostgreSQL and Redis have no host bindings and are attached only to the private Docker network. FastAPI risk service is private. PostgreSQL, Redis, and Caddy certificate data use persistent volumes.

```text
Internet :80/:443 -> Caddy -> Next.js
                         -> Express API -> PostgreSQL / Redis / private risk API
```

## Oracle VM setup

1. Create an Oracle Always Free Ampere ARM64 VM running Ubuntu 22.04 or 24.04. Select an `aarch64`/`arm64` shape and record its public IPv4 address.
2. Add an SSH key during VM creation. Keep the private key outside this repository.
3. Allow TCP 22 only from an administrator CIDR, TCP 80 for ACME HTTP validation, and TCP 443 publicly. Do not allow 3000, 4000, 5432, 6379, or 8000.
4. After confirming SSH, configure Ubuntu firewall:

```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow from YOUR_ADMIN_CIDR to any port 22 proto tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

5. Install Docker Engine and the Compose plugin using Docker’s official Ubuntu instructions. This repository does not provision cloud resources.

## ARM64 compatibility

Production bases are `node:22-alpine`, `python:3.12-slim`, `postgres:16-alpine`, `redis:7-alpine`, and `caddy:2-alpine`. These are selected as official multi-architecture images. The production Node dependencies include `pg` and `bcryptjs`; no x86-only native module is intentionally used. This is not a completed ARM build claim.

Verify on the ARM VM:

```bash
uname -m
docker buildx imagetools inspect node:22-alpine
docker buildx imagetools inspect python:3.12-slim
docker buildx imagetools inspect postgres:16-alpine
docker buildx imagetools inspect redis:7-alpine
docker buildx imagetools inspect caddy:2-alpine
docker compose --env-file .env.production.example -f docker-compose.production.yml config
```

Every image must list `linux/arm64`. Development `docker-compose.yml` remains unchanged for x86_64 support.

## DNS and secrets

Create an A record for a domain you control, such as `wallet.your-domain.example`, pointing to the VM IP. Do not use the placeholder domain.

```bash
git clone https://github.com/VikashITB/FinCore.git
cd FinCore
cp .env.production.example .env.production
chmod 600 .env.production
./scripts/generate-production-secrets.sh 48
sudo install -d -m 700 /etc/fincore
openssl rand -hex 48 | sudo tee /etc/fincore/backup-passphrase >/dev/null
sudo chmod 600 /etc/fincore/backup-passphrase
```

Replace all `CHANGE_ME` values, use the real DNS name for `DOMAIN` and `CORS_ORIGIN`, and use the same password in `POSTGRES_PASSWORD` and `DATABASE_URL`. Never commit `.env.production`.

The API uses bearer JWTs rather than cookies. CORS is restricted by `CORS_ORIGIN`; there is no production cookie setting to configure in the current authentication design. If cookie sessions are added later, use `Secure`, `HttpOnly`, and an appropriate `SameSite` policy.

## Deploy and update

```bash
chmod +x scripts/*.sh
./scripts/deploy-oracle.sh
```

The deployment script validates Docker and the environment, rejects placeholders, validates Compose, builds and starts services, applies the idempotent schema/seed SQL, and waits for the API health endpoint. No cloud provisioning is performed.

After a GitHub push, update manually:

```bash
git fetch origin
git checkout main
git pull --ff-only origin main
./scripts/deploy-oracle.sh
```

No automatic GitHub deployment or production approval workflow is configured.

## HTTPS verification

After DNS propagation and ingress setup:

```bash
curl -I https://YOUR_REAL_DOMAIN/
curl -fsS https://YOUR_REAL_DOMAIN/health
```

Caddy provisions and renews certificates automatically. No HTTPS success is claimed by this repository.

## Backups and recovery

Set `BACKUP_DIR`, `BACKUP_ENCRYPTION_KEY_FILE`, and `BACKUP_RETENTION_DAYS`. Run a daily encrypted backup from cron or systemd:

```bash
sudo mkdir -p /var/backups/fincore
sudo chown "$USER" /var/backups/fincore
BACKUP_DIR=/var/backups/fincore ./scripts/backup-postgres.sh
```

The backup script creates a PostgreSQL custom-format dump, encrypts it with GPG AES-256 using the passphrase file, removes its plaintext temporary file, and deletes encrypted files older than the retention period. Copy encrypted backups to independent storage.

Verify without overwriting production:

```bash
./scripts/restore-test.sh /var/backups/fincore/fincore-YYYYMMDDTHHMMSSZ.dump.gpg
```

The restore script decrypts to a temporary file, creates a uniquely named isolated database, restores there, checks core table counts, and drops only that test database. It never invokes `pg_restore` against the production database.

## Troubleshooting

- `DOMAIN must be set`: use `--env-file .env.production` and confirm no `CHANGE_ME` values remain.
- Certificate failure: verify DNS, Oracle ingress, UFW, and ports 80/443.
- API unhealthy: run `docker compose --env-file .env.production -f docker-compose.production.yml logs --tail=200 api postgres`.
- Migration failure: inspect logs; do not delete the production volume.
- ARM image failure: verify `linux/arm64` with the `buildx imagetools inspect` commands.
- Backup failure: check GPG, passphrase permissions, free disk space, and Docker/Postgres health.
- Web cannot reach API: the web image uses `NEXT_PUBLIC_API_URL=/api`; confirm Caddy routes `/api/*` to `api`.

## Local versus cloud evidence

`docker-compose.yml` is local development. `docker-compose.production.yml` and this document are deployment preparation artifacts. Local Compose syntax/build success is not proof of Oracle deployment, ARM64 runtime, public DNS, HTTPS issuance, backup success, or recovery.
