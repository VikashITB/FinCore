# FinCore

**Synthetic digital wallet, double-entry ledger, and payment-processing simulation platform.**

[![CI](https://github.com/VikashITB/FinCore/actions/workflows/ci.yml/badge.svg)](.github/workflows/ci.yml) ![Next.js](https://img.shields.io/badge/Next.js-15-000000?logo=nextdotjs&logoColor=white) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white) ![Tests](https://img.shields.io/badge/tests-26%20API%20%7C%207%20Python%20%7C%204%20Playwright-brightgreen)

> **Disclaimer:** FinCore is an educational, fully synthetic fintech project. It does not process real money, connect to live payment providers, or store real payment credentials. All users, transactions, and financial data are synthetic.

FinCore is what it is: a digital wallet, double-entry ledger, and payment-processing simulation platform for demonstrating wallet, transfer, identity, API, database, and infrastructure patterns. It is **not** a real financial service or production payment platform.

> Provider, MFA, email, SMS, and risk behavior is simulated or locally adapted. Local verification is not a production deployment claim.

## Overview

FinCore models a wallet product in which customers hold wallets and transfer synthetic funds while operations users inspect activity. The PostgreSQL path writes balance changes and double-entry ledger rows inside transactions.

It demonstrates PostgreSQL persistence, row locking, ACID transfers, integer minor-unit amounts, idempotency keys, RBAC, ownership checks, audit history, immutable ledger-entry protection, HMAC webhook ingestion, a manually triggered outbox worker, an authenticated Express-to-FastAPI risk call, Decimal calculation utilities, and a role-aware Next.js UI.

## Verification status

Latest repository evidence is dated 30 November 2026:

| Area | Result |
|---|---|
| API and PostgreSQL suites | **26 passed, 0 skipped** against isolated fincore_ci_submission_20261130 |
| Python | **7 passed**: 4 calculations and 3 risk tests |
| Playwright | **4 passed** |
| API/Next.js builds and web lint | Passed |
| Docker and local runtime | Locally verified; Postgres, API, risk API, and Redis were healthy/running |
| Cloud deployment, HTTPS, ARM64 build, hosted CI, scheduled recovery | **Not verified** |

See [BUILD_STATUS](docs/BUILD_STATUS.md), the [assessment matrix](docs/assessments/ASSESSMENT_MATRIX.md), and the [final submission report](docs/evidence/FINAL_SUBMISSION_REPORT.md).

## Architecture

Solid arrows are implemented runtime connections. Redis is provisioned but unused by application code; calculations are standalone. Caddy is used only by production Compose.

~~~mermaid
flowchart LR
  Browser([Browser]) --> Caddy[Caddy HTTPS reverse proxy]
  Caddy --> Web[Next.js 15 web app]
  Caddy --> API[Express 5 TypeScript API]
  Web -->|REST and Bearer JWT| API
  API -->|SQL, locks, transactions| PG[(PostgreSQL 16)]
  API -->|X-Internal-Secret| Risk[FastAPI risk service]
  Provider[Payment provider or simulator] -->|HMAC webhook| API
  API --> Events[(provider_events and notification_outbox)]
  Worker[Manual POST /api/v1/workers/process] -->|SKIP LOCKED claim| Events
  Redis[(Redis 7 provisioned only)]
  Calc[financial-calculations library and CLI]
~~~

Local development connects directly to ports 3000 and 4000; production routes /api/* and /health to the API. See the [system architecture](docs/architecture/SYSTEM_ARCHITECTURE.mmd), [data flow](docs/architecture/DATA_FLOW.mmd), [transfer sequence](docs/architecture/TRANSFER_SEQUENCE.mmd), and [PostgreSQL ERD](docs/architecture/POSTGRES_ERD.mmd).

The root web page is the verified role-aware dashboard. /customer and /operations are navigation contexts, not separate full dashboards. Redis is health-checked only; login/MFA/recovery limits are in-process. The calculations package is tested but not called by the API.

## Financial architecture

| Concern | Implemented behavior |
|---|---|
| Double-entry ledger | Transfers, successful payment intents, refunds, and reversals create paired debit/credit entries. |
| Transfers | Wallets lock in deterministic order; balances, entries, transfer, and audit record commit together. |
| Payment intents | created to processing to succeeded/failed, or created to canceled; provider is simulated. |
| Refunds | Finance-admin only; cumulative refunds are capped and require sufficient wallet funds. |
| Reversals | Finance-admin only; one reversal per transfer and destination-funds check. Current code changes available_minor but not ledger_minor, a known limitation. |
| Idempotency | Payment-intent replays compare parameters; transfer replays do not compare a changed body. |
| Immutable ledger | A trigger rejects UPDATE/DELETE on ledger_entries; balanced totals are application-enforced. |
| Reconciliation | Tested Python helper only; no API endpoint. |

## Security and integrations

- Bcrypt password hashes, short-lived HS256 JWTs, RBAC, and customer ownership checks are implemented.
- Refresh tokens are random, hashed, and rotated. Reuse is rejected, but the current implementation does not revoke the entire refresh-token family.
- Webhooks verify HMAC-SHA256 over the raw body and deduplicate provider/event_id. Stored events are not automatically applied to payment state.
- The worker uses FOR UPDATE SKIP LOCKED and marks event/outbox rows processed/sent. No scheduler or real email/SMS producer exists.
- Provider, MFA, email, SMS, and risk behavior are simulators/local adapters. Redis is not an active queue or cache.

## Technology stack

| Layer | Versions/source |
|---|---|
| Frontend | Next.js 15.1.3, React 19.0.0, TypeScript 5.7.2, TanStack Query 5, React Hook Form, Zod |
| API | Node.js 22 in CI/Docker, Express 5.1.0, pg 8.13.1, bcryptjs, JWT, Zod |
| Services | Python 3.12 in CI; FastAPI 0.115.6, Pydantic 2.10.4, Uvicorn 0.34.0 |
| Database/testing | PostgreSQL 16 Alpine, Vitest 2.1.8, Supertest, Playwright 1.49.1, pytest 8.3.4 |
| Infrastructure | Docker Compose, Redis 7 Alpine, Caddy 2, GitHub Actions |

## Database and migrations

SQL files 001_initial.sql through 004_identity_integrations.sql create the schema, synthetic seed data, financial tables, sessions/MFA/recovery, provider events, and notification outbox. See the [database design](docs/database/DATABASE_DESIGN.md).

- [scripts/migrate.ps1](scripts/migrate.ps1) is the local/development PowerShell workflow. It runs 001-004, including synthetic 002_seed.sql, with ON_ERROR_STOP=1 and a nonzero failure check.
- [scripts/migrate-production.sh](scripts/migrate-production.sh) runs 001, 003, and 004 only. It excludes demo seed data and uses set -euo pipefail plus ON_ERROR_STOP=1.
- SQL uses IF NOT EXISTS in many places and seed reruns preserve wallet balances, but there is no migration ledger; rerun safety is not a blanket guarantee. Validate with a disposable database.

## Project structure

```text
apps/api/                         Express API, PostgreSQL store, tests
apps/web/                         Next.js dashboard and Playwright tests
services/risk-api/                FastAPI risk service and pytest tests
services/financial-calculations/  Decimal calculations and tests
infra/postgres/                   SQL migrations 001–004 and local seed
scripts/                          migration, backup, restore, deployment tools
docs/                             architecture, API, security, deployment, evidence
```

## Getting started

Prerequisites: Node.js 22, npm, Docker with Compose, and Python 3.12 for Python services outside Docker.

~~~powershell
Copy-Item .env.example .env
npm.cmd install
docker compose up --build
~~~

On a fresh PostgreSQL volume, Compose applies infra/postgres, including synthetic seed data. API: http://localhost:4000; web: http://localhost:3000; risk service: http://localhost:8000.

For an external development database, set DATABASE_URL and run npm.cmd run db:migrate. Do not use the development seed workflow as a production migration procedure, and do not run production migrations against the existing development database without an isolated backup and validation plan.

Synthetic demo accounts use password demo: alice@demo.fincore, bob@demo.fincore, and ops@demo.fincore. No finance-admin or platform-admin demo user is seeded.

## API documentation

The maintained [OpenAPI specification](docs/api/openapi.yaml) and [Postman collection](postman/FinCore.postman_collection.json) cover the implemented /api/v1 route surface.

~~~powershell
$login = Invoke-RestMethod -Method Post http://localhost:4000/api/v1/auth/login -ContentType 'application/json' -Body '{"email":"alice@demo.fincore","password":"demo"}'
$token = $login.data.accessToken
Invoke-RestMethod -Method Post http://localhost:4000/api/v1/transfers -Headers @{ Authorization = "Bearer $token" } -ContentType 'application/json' -Body '{"sourceWalletId":"wal_alice","destinationWalletId":"wal_bob","amountMinor":2500,"currency":"USD","idempotencyKey":"demo-transfer-0001"}'
~~~

Amounts are integer minor units. Typical errors include FORBIDDEN, WALLET_NOT_FOUND, CURRENCY_MISMATCH, and INSUFFICIENT_FUNDS. Route permissions are role-specific.

## Testing and quality

~~~powershell
npm.cmd run test:api:stable
npm.cmd run build
npm.cmd run lint -w apps/web
npm.cmd run test:e2e -w apps/web
python -m pytest services/risk-api services/financial-calculations
docker compose config --quiet
git diff --check
~~~

PostgreSQL tests require an isolated FINCORE_TEST_DATABASE_URL (or documented legacy variables). Do not point them at a development database. CI runs Node tests/builds and Python tests; no hosted CI run is claimed here.

## Screenshots and evidence

Screenshots are retained under [docs/evidence/screenshots](docs/evidence/screenshots):

| Login | Customer dashboard | Successful transfer |
|---|---|---|
| ![Login](docs/evidence/screenshots/login.png) | ![Customer dashboard](docs/evidence/screenshots/customer-dashboard.png) | ![Successful transfer](docs/evidence/screenshots/successful-transfer.png) |

See the [submission checklist](docs/evidence/SUBMISSION_CHECKLIST.md), [demo script](docs/evidence/DEMO_SCRIPT.md), [restore drill](docs/evidence/RESTORE_DRILL_2026-11-30.md), and [backup/recovery guide](docs/deployment/BACKUP_AND_RECOVERY.md).

## Deployment and limitations

Production-oriented Compose, Caddy, Dockerfiles, backup/restore scripts, and an [Oracle Cloud preparation guide](docs/deployment/ORACLE_FREE_DEPLOYMENT.md) exist. Local Docker validation is not a live cloud deployment claim. Cloud deployment, public HTTPS, scheduled workers, off-host backups, ARM64 builds, and production recovery remain unverified.

Known limitations: synthetic providers/MFA/email/SMS/risk; no regulatory claim; refresh-token reuse does not revoke its family; reversals do not update ledger_minor; transfer replay payloads are not compared; provider events are not applied to payment state; outbox delivery has no real producer; Redis and calculations are not API-integrated; statements omit payment/refund/reversal history.

## Roadmap

Revoke refresh-token families on reuse, correct reversal ledger balances, compare transfer replay payloads, add database-level ledger-balance checks, connect Redis or remove it, expose reconciliation/richer statements, schedule real provider/outbox adapters, and verify deployment and recovery end to end.

## Author

**Vikash Gupta** · [GitHub](https://github.com/VikashITB) · [Repository](https://github.com/VikashITB/FinCore)
