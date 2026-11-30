# FinCore

FinCore is an educational, synthetic digital wallet and double-entry ledger platform. It never processes real money or stores real payment credentials.

## Run locally

1. Copy `.env.example` to `.env`.
2. Run `npm.cmd install` from the repository root.
3. Start the persistent stack with `docker compose up --build`. PostgreSQL applies `infra/postgres/001_initial.sql` and `002_seed.sql` on a fresh volume.
4. For an external PostgreSQL instance, set `DATABASE_URL` and run `npm.cmd run db:migrate`.
5. Run `npm.cmd run dev` for the API and `npm.cmd run dev -w apps/web` for the web application.
5. Risk service: `python -m uvicorn services.risk-api.main:app --port 8000` (run from its directory instead for imports).

Demo accounts use password `demo`: `alice@demo.fincore`, `bob@demo.fincore`, and `ops@demo.fincore`.

## Verification

`npm.cmd run test:api:stable`, `npm.cmd run build`, and from `services/financial-calculations`, `pytest`; from `services/risk-api`, `pytest`. For a live Postgres test database, set `RUN_PG_INTEGRATION=1` and `DATABASE_URL`, then rerun `npm.cmd run test:api:stable`.

The production/default API server uses `PgStore` and PostgreSQL. The in-memory store is only selected explicitly by unit tests. The payment provider, MFA, email, SMS, and risk signals are explicitly simulated.

See [docs/BUILD_STATUS.md](docs/BUILD_STATUS.md), [docs/assessments/ASSESSMENT_MATRIX.md](docs/assessments/ASSESSMENT_MATRIX.md), and the API's `/health` endpoint.

