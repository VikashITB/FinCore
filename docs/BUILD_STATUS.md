# Final build status and submission audit

Updated 2026-11-30.

## Overall status

FinCore is a working educational vertical slice with a PostgreSQL-backed default API path, simulated financial data, an API-connected responsive customer/operations frontend, a FastAPI risk service, Decimal calculations, Docker configuration, and basic CI. It is not submission-complete for all 15 assessments.

The application server uses `PgStore` by default. The in-memory `Store` is selected explicitly by unit tests. PostgreSQL migrations and deterministic seed data are in `infra/postgres/001_initial.sql` and `002_seed.sql`. Passwords now use bcrypt hashes; the documented demo password remains `demo` but is never persisted as plaintext.

## Audit evidence executed in this checkout

- Final API/PostgreSQL suite: 26 passed, 0 skipped against isolated `fincore_ci_submission_20261130`.
- API TypeScript build and Next.js production build passed.
- Playwright: 4 passed.
- Frontend ESLint passed.
- Python: 7 passed (4 calculations, 3 risk).
- Docker Compose config passed; Postgres, API and risk API are healthy and Redis is running.
- Migration 004 was applied additively to the Docker development database after a verified custom-format backup.
- Customer and operations demo login passed; live Alice-to-Bob transfer returned completed.

## Important current limitations

Real MFA provider delivery, real provider/email/SMS integrations, hosted CI approval/rollback, cloud deployment/HTTPS, ARM64 runtime and cloud recovery are external blockers. The in-repository local and isolated verification is complete for the implemented scope.

See [ASSESSMENT_MATRIX.md](assessments/ASSESSMENT_MATRIX.md) for the assessment-by-assessment disposition and [DEMO_SCRIPT.md](evidence/DEMO_SCRIPT.md) for the safe walkthrough.

The final evaluator-facing report is [FINAL_SUBMISSION_REPORT.md](evidence/FINAL_SUBMISSION_REPORT.md), with a generated [PDF version](evidence/FINAL_SUBMISSION_REPORT.pdf). The three empty PowerShell transcript placeholders were removed because they contained no command output and were not valid evidence.

## Oracle deployment preparation

Production deployment artifacts now include `docker-compose.production.yml`, ARM-oriented production Dockerfiles, Caddy HTTPS routing, `.env.production.example`, Ubuntu deployment/migration scripts, encrypted PostgreSQL backup and isolated restore-test scripts, and [ORACLE_FREE_DEPLOYMENT.md](deployment/ORACLE_FREE_DEPLOYMENT.md). Compose configuration syntax passed with the example environment. A local encrypted backup and isolated restore drill passed; the production Docker build was blocked by Docker buildx access (`C:\Users\ASUS\.docker\buildx\instances` permission denied), so ARM image manifests, production image builds, service startup, HTTPS, Oracle backup scheduling, off-VM storage and cloud recovery remain unverified.

API contract artifacts now include [openapi.yaml](api/openapi.yaml), [the Postman collection](../postman/FinCore.postman_collection.json), and editable Mermaid sources under `docs/architecture/`. These describe only implemented routes and actual migrated tables.

## Integration audit

The Express operations risk-alert route now calls the FastAPI service through `apps/api/src/risk-client.ts`. It sends `X-Internal-Secret`, applies a bounded timeout, rejects non-2xx and malformed responses, validates the response shape, and returns a generic 503 when the upstream is unavailable. The FastAPI service rejects missing or incorrect secrets. The risk client and route tests pass; the secret is restricted to backend/container environment configuration and is not referenced by the frontend. The live container-to-container path remains unverified because Docker was unavailable.

