# Final build status and submission audit

Updated 2026-11-30.

## Overall status

FinCore is a working educational vertical slice with a PostgreSQL-backed default API path, simulated financial data, an API-connected responsive customer/operations frontend, a FastAPI risk service, Decimal calculations, Docker configuration, and basic CI. It is not submission-complete for all 15 assessments.

The application server uses `PgStore` by default. The in-memory `Store` is selected explicitly by unit tests. PostgreSQL migrations and deterministic seed data are in `infra/postgres/001_initial.sql` and `002_seed.sql`. Passwords now use bcrypt hashes; the documented demo password remains `demo` but is never persisted as plaintext.

## Audit evidence executed in this checkout

- API: 7 unit/auth tests passed after the password-security change, covering valid/invalid/unknown login, hash storage, hash non-disclosure, registration/password change hashing, and the existing transfer test. Four PostgreSQL integration tests remain gated by both `DATABASE_URL` and `RUN_PG_INTEGRATION`.
- API TypeScript build: passed.
- Next.js production build: passed.
- Playwright login/validation and mobile responsive journeys: 2 passed; screenshots captured at `docs/evidence/screenshots/login.png` and `login-mobile.png`.
- Frontend TypeScript checking: passed as part of the Next.js build.
- Frontend ESLint: passed with `npm.cmd run lint -w apps/web`.
- Financial calculations: 2 pytest tests passed.
- FastAPI risk service: 1 pytest test passed.
- `docker compose config`: passed.
- Docker runtime: blocked; the Docker daemon was unavailable (`permission denied while trying to connect to the Docker API`).

## Important implementation gaps

Refresh-token rotation/revocation, persistent sessions, real MFA, password recovery, durable webhook/provider events, background jobs, reversals/refunds/disputes/reconciliation, most operations workflows, complete OpenAPI/Postman artifacts, API-dependent Playwright journeys, production deployment/HTTPS, backup restore evidence, and executable incident simulations are not implemented or verified. The PostgreSQL integration suite was not run because no PostgreSQL instance was available.

See [ASSESSMENT_MATRIX.md](assessments/ASSESSMENT_MATRIX.md) for the assessment-by-assessment disposition and [DEMO_SCRIPT.md](evidence/DEMO_SCRIPT.md) for the safe walkthrough.

