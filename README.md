# FinCore

FinCore is an educational, synthetic digital wallet and double-entry ledger platform. It never processes real money or stores real payment credentials.

## Architecture

```mermaid
flowchart LR
    Browser[Browser] --> Caddy[Caddy HTTPS]
    Caddy --> Web[Next.js]
    Caddy --> API[Express API]
    API --> DB[(PostgreSQL)]
    API --> Redis[(Redis)]
    API --> Risk[FastAPI risk service]
```

Editable diagrams and detailed flows:

- [System architecture](docs/architecture/SYSTEM_ARCHITECTURE.mmd)
- [Service/data flow](docs/architecture/DATA_FLOW.mmd)
- [Transfer sequence](docs/architecture/TRANSFER_SEQUENCE.mmd)
- [PostgreSQL ERD](docs/architecture/POSTGRES_ERD.mmd)
- [Database design](docs/database/DATABASE_DESIGN.md)

## Run locally

1. Copy `.env.example` to `.env`.
2. Run `npm.cmd install` from the repository root.
3. Start the persistent stack with `docker compose up --build`. PostgreSQL applies `infra/postgres/001_initial.sql` and `002_seed.sql` on a fresh volume.
4. For an external PostgreSQL instance, set `DATABASE_URL` and run `npm.cmd run db:migrate`.
5. Run `npm.cmd run dev` for the API and `npm.cmd run dev -w apps/web` for the web application.
6. Risk service: run `python -m uvicorn main:app --port 8000` from `services/risk-api`.

Demo accounts use password `demo`: `alice@demo.fincore`, `bob@demo.fincore`, and `ops@demo.fincore`.

## Verification

`npm.cmd run test:api:stable`, `npm.cmd run build`, `npm.cmd run test:e2e -w apps/web`, and from `services/financial-calculations`, `pytest`; from `services/risk-api`, `pytest`. For a live Postgres test database, set `RUN_PG_INTEGRATION=1` and `DATABASE_URL`, then rerun `npm.cmd run test:api:stable`.

Current evidence: 12 API tests passed with 4 PostgreSQL tests skipped in the final local environment; 2 financial-calculation tests and 3 risk-service tests passed; API/Next.js builds and frontend lint passed. Docker runtime and live PostgreSQL integration require a working Docker daemon and test database. The CI workflow is [.github/workflows/ci.yml](.github/workflows/ci.yml).

The production/default API server uses `PgStore` and PostgreSQL. The in-memory store is only selected explicitly by unit tests. The payment provider, MFA, email, SMS, and risk signals are explicitly simulated.

See [docs/BUILD_STATUS.md](docs/BUILD_STATUS.md), [docs/assessments/ASSESSMENT_MATRIX.md](docs/assessments/ASSESSMENT_MATRIX.md), and the API's `/health` endpoint.

## Submission evidence

- [Final submission report](docs/evidence/FINAL_SUBMISSION_REPORT.md)
- [Submission checklist](docs/evidence/SUBMISSION_CHECKLIST.md)
- [Demo script](docs/evidence/DEMO_SCRIPT.md)
- [Restore drill evidence](docs/evidence/RESTORE_DRILL_2026-11-30.md)
- [Customer dashboard screenshot](docs/evidence/screenshots/customer-dashboard.png)
- [Transfer screenshot](docs/evidence/screenshots/successful-transfer.png)
- [Backup and recovery guide](docs/deployment/BACKUP_AND_RECOVERY.md)

For Oracle Cloud Always Free ARM64 deployment preparation, see [docs/deployment/ORACLE_FREE_DEPLOYMENT.md](docs/deployment/ORACLE_FREE_DEPLOYMENT.md). The production Compose file does not provision cloud resources or claim a live deployment.

## API documentation

The implemented Express and FastAPI routes are documented in [docs/api/openapi.yaml](docs/api/openapi.yaml). A runnable request collection is available at [postman/FinCore.postman_collection.json](postman/FinCore.postman_collection.json). Unsupported beneficiary, statement, dispute, webhook, refund, reversal, reconciliation, and settlement workflows are not documented as implemented.

## Submission readiness

The current code is suitable for demonstrating the implemented vertical slice, not for claiming all 15 assessments complete. Run `npm.cmd run test:api:stable`, `npm.cmd run build`, both Python test commands, and `docker compose config`. Live PostgreSQL tests require a running database and `RUN_PG_INTEGRATION=1`; Docker runtime checks require a running Docker daemon. See [docs/evidence/SUBMISSION_CHECKLIST.md](docs/evidence/SUBMISSION_CHECKLIST.md).

