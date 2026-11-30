# Build status

Updated 2026-11-30.

## Current state

The default Express server now uses a PostgreSQL-backed repository. React/Next.js customer shell, JWT demo authentication, server-side role/resource checks, idempotent PostgreSQL transfer posting with row locks and balanced entries, migrations/seed data, FastAPI risk analytics, Decimal calculations, Docker Compose, and automated tests are implemented.

## Verified

- API unit tests: PASS — 2 tests using the explicit in-memory test adapter.
- PostgreSQL integration tests: PRESENT but skipped unless `DATABASE_URL` or `RUN_PG_INTEGRATION` is set; Docker daemon was unavailable in this environment.
- TypeScript and Next.js production build: PASS; Next emits one autoprefixer warning.
- Python financial calculations: PASS — 2 tests.
- Python risk service: PASS — 1 test.
- Docker build/runtime: not run because container availability is not established.

## Explicit limitations

PostgreSQL persistence is now the default application path. The in-memory adapter is test-only. Refresh-token persistence/rotation, full operations workflow pages, provider webhook routes, background workers, Playwright evidence, and full assessment behavior remain incomplete. Docker startup and live PostgreSQL integration could not be verified because the Docker daemon is not running.

## Next work

Run `docker compose up --build`, then `npm.cmd run db:migrate` if using an external Postgres, set `DATABASE_URL`, and execute `npm.cmd run test:api:stable` with `RUN_PG_INTEGRATION=1` to activate the live integration suite.

