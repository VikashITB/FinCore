# FinCore assessment matrix — 30 November 2026

This matrix is based on source inspection and commands run in the current `main` checkout. “Implemented” means present in source; “locally verified” means exercised by a passing test or command. Documentation is not proof of a live deployment.

| # | Assessment | Status | Evidence / limitation |
|---:|---|---|---|
| 01 | Frontend | IMPLEMENTED; LOCALLY VERIFIED | Root login/dashboard, wallet, transfer, transaction and role-aware operations views were built and linted. Four Playwright tests pass. `/customer` and `/operations` now clearly identify themselves as navigation contexts, not full dashboards. |
| 02 | REST APIs | IMPLEMENTED; LOCALLY POSTGRESQL VERIFIED | Twenty-six API and PostgreSQL tests pass with zero skips against the fresh isolated `fincore_ci_submission_20261130` database. |
| 03 | Double-entry ledger | IMPLEMENTED; LOCALLY POSTGRESQL VERIFIED | Migrations 001–004 apply sequentially to the isolated database. Legacy and Phase 1 ledger suites pass. |
| 04 | Identity and authorization | IMPLEMENTED; LOCALLY VERIFIED | Migration 004 was backed up and applied additively to the Docker development database. Customer and operations demo logins pass; unit/security tests pass. MFA/recovery remains synthetic. |
| 05 | Python calculations | IMPLEMENTED; LOCALLY VERIFIED | Seven Python tests pass: four calculation tests and three risk tests. |
| 06 | FastAPI risk analytics | IMPLEMENTED; LOCALLY VERIFIED AT TEST BOUNDARIES | Three risk tests pass and Docker risk/API health pass. Live provider-style or hosted behavior remains unverified. |
| 07 | Transfer consistency | IMPLEMENTED; LOCALLY POSTGRESQL VERIFIED | The legacy and Phase 1 PostgreSQL suites pass against the isolated database. |
| 08 | Payment/provider integrations | SIMULATED / LOCAL ADAPTERS | HMAC, event persistence and worker paths are implemented, but no real provider, queue, email/SMS or external settlement is connected. |
| 09 | Containerized stack | LOCALLY VERIFIED | Local Compose built/started; Postgres, API and risk API are healthy and Redis is running. Cloud/ARM64/production HTTPS remain unverified. |
| 10 | Governance | PARTIALLY IMPLEMENTED | Repository governance files and CI workflow exist; hosted branch protection/review enforcement remain external. |
| 11 | CI/CD | PREPARED; HOSTED-UNVERIFIED | Workflow syntax/configuration passed locally. No independently verified hosted run, approval gate or rollback is claimed. |
| 12 | Testing | LOCALLY VERIFIED FOR IMPLEMENTED SCOPE | API/PostgreSQL: 26 passed, 0 skipped. Python: 7 passed. Playwright: 4 passed. Live cloud, real-provider and hosted tests remain unverified. |
| 13 | API contracts | IMPLEMENTED AS MAINTAINED ARTIFACTS | OpenAPI and Postman describe implemented routes; they are maintained artifacts, not generated from a live deployment. |
| 14 | Deployment/recovery | LOCAL PREPARATION; CLOUD-UNVERIFIED | Docker Compose and recorded local restore evidence exist. Oracle/cloud deployment, ARM64 build, HTTPS, scheduling, off-VM storage and cloud recovery remain unverified. |
| 15 | Incident simulation | LOCALLY IMPLEMENTED | `scripts/simulate-incidents.py` executes six synthetic scenarios. No production or cloud incident is claimed. |

## Executed evidence

- Fresh isolated database: `fincore_ci_submission_20261130`; migrations 001–004 applied sequentially.
- `npm.cmd run test:api:stable` with isolated database variables: 26 passed, 0 skipped.
- `npm.cmd run build`: API and Next.js builds passed.
- `npm.cmd run lint -w apps/web`: passed.
- Playwright: 4 passed.
- Python: 7 passed.
- Incident simulation: all six scenarios executed.
- `docker compose config --quiet`: passed.
- `docker compose ps`: Postgres, API and risk API healthy; Redis running.

## Explicit boundaries

The application is synthetic. `/customer` and `/operations` are navigation contexts, not complete dashboards. Migration 004 was applied additively after backup to the existing Docker development database, and customer/operations demo logins pass. No data was dropped or reset. Cloud deployment, real providers and hosted recovery remain unverified.
