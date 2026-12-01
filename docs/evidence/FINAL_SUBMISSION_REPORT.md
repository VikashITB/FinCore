# FinCore final submission evidence

**Branch reviewed:** `main`
**Review date:** 30 November 2026

> FinCore is a synthetic wallet and ledger application. It does not process real money or connect to a real payment provider.

## Executive summary

The current implementation provides a customer login, wallet and transaction read surface, simulated transfers, role-protected operations risk/audit routes, PostgreSQL persistence code, and a Next.js interface. The API also contains source implementations for beneficiary, payment-intent, dispute, statement, refund, reversal, refresh-token, MFA, recovery, provider-webhook and worker routes.

The strongest directly verified evidence in this checkout is migrations 001–004 on a fresh isolated `fincore_ci_submission_20261130` database, 26 API/PostgreSQL tests with zero skips, Python tests, TypeScript/Next.js builds, web lint, four Playwright tests and successful live demo login. A custom-format backup was taken before applying only migration 004 to the existing Docker development database. Core counts remained unchanged. Cloud deployment and provider delivery remain unverified.

## Working application surface

- `/` is the real login and role-aware dashboard route.
- `/customer` and `/operations` are small navigation/description pages; they are not full dashboards.
- Customer login uses `POST /api/v1/auth/login` with the synthetic accounts shown in the UI.
- Authenticated customer reads use `GET /api/v1/wallets` and `GET /api/v1/transactions`.
- The transfer form calls `POST /api/v1/transfers`; the API returns `simulated: true` and uses idempotency, ownership and funds checks.
- Operations views call `GET /api/v1/risk/alerts` and `GET /api/v1/admin/audit` for authorized roles.
- The UI explicitly labels unsupported or pending areas and does not turn them into completed dashboards.

## Status vocabulary

- **Implemented:** present in source code or configuration.
- **Locally verified:** exercised by a passing test or successful local command in this review.
- **Simulated:** synthetic data, in-memory adapters, heuristic risk signals, or provider-style behavior; not real financial/provider activity.
- **Cloud-unverified:** no Oracle VM, public URL, hosted database, HTTPS issuance, cloud recovery or hosted CI run was verified.

## Assessment matrix

| # | Area | Status | Evidence and limitation |
|---:|---|---|---|
| 01 | Frontend | Implemented; partially locally verified | Root login/dashboard, wallet, transfer, transaction, profile and operations views are implemented. API-dependent dashboard journeys were not covered by the passing Playwright tests; `/customer` and `/operations` are navigation pages. |
| 02 | REST APIs | Implemented; locally PostgreSQL verified | 26 API/PostgreSQL tests pass, including beneficiary, payment-intent, refund, dispute and statement paths. |
| 03 | Ledger | Implemented; locally PostgreSQL verified | Migrations 001–004 applied to an isolated database; transfer and Phase 1 ledger suites pass with no skips. |
| 04 | Identity | Locally verified | Migration 004 applied additively after backup; customer and operations demo logins pass; MFA/recovery remain synthetic. |
| 05 | Calculations | Implemented; locally verified for current scope | Decimal calculation module tests: 4 passed. This does not establish a complete statement/reconciliation product. |
| 06 | Risk | Implemented; locally verified at boundaries | FastAPI tests: 3 passed. Express risk route tests: 3 passed, using a mocked client. Live container networking and hosted operation are unverified. |
| 07 | Transfers | Implemented; locally PostgreSQL verified | Legacy PG transfer and Phase 1 suites pass against the isolated database. |
| 08 | Payment/provider integrations | Simulated and implemented as local adapters; not provider-verified | Source contains HMAC/provider-event/worker paths and synthetic payment-intent lifecycle behavior. No real provider, webhook delivery, email/SMS delivery or cloud queue is connected or claimed. |
| 09 | Containers | Locally verified | Local Compose services are running: Postgres, API and risk API healthy; Redis running. Production Compose/ARM64/HTTPS remain unverified. |
| 10 | Governance | Partially implemented | Repository guidance and CI configuration exist; hosted branch protection and review enforcement were not verified. |
| 11 | CI/CD | Prepared; hosted execution unverified | Workflow/configuration exists, but no independently verified hosted run, deployment approval or rollback is claimed. |
| 12 | Testing | Locally verified for implemented scope | API/PostgreSQL: 26 passed, 0 skipped. Python: 7 passed. Playwright: 4 passed. Cloud/hosted tests remain unverified. |
| 13 | Contracts | Implemented as maintained artifacts | OpenAPI and Postman files document the implemented route surface; they are not generated from a live deployment. |
| 14 | Deployment/recovery | Local preparation implemented; cloud-unverified | Backup/restore scripts and recorded local restore evidence exist. Oracle/cloud deployment, ARM image build, HTTPS, scheduling, off-VM storage and cloud recovery were not verified. |
| 15 | Incidents | Partially implemented | Runbook/simulation material exists, but no production incident or cloud recovery is claimed. |

## Latest local verification

| Check | Result |
|---|---|
| Migrations 001–004 | Applied sequentially to fresh isolated `fincore_ci_submission_20261130`; all 16 public tables confirmed. |
| API/PostgreSQL suite | 26 passed, 0 skipped across 6 Vitest files. |
| `npm.cmd run build` | API TypeScript and Next.js production builds passed. |
| `npm.cmd run lint -w apps/web` | Passed. |
| Playwright | 4 passed. |
| Python | 7 passed (4 calculations, 3 risk). |
| Incident simulation | All six local scenarios executed. |
| Docker Compose | Postgres, API and risk API healthy; Redis running. |
| Live demo login | Customer and operations logins pass against the migrated Docker development database. |
| Cloud/production | Not deployed or verified. |

The isolated PostgreSQL suite supersedes earlier `15 passed / 11 skipped` evidence.

## Security and limitations

Password hashes use bcrypt; public user responses omit password hashes; JWT roles and customer wallet ownership are enforced; risk requests use an internal-secret boundary; and transfers use idempotency/funds validation in the relevant store implementations. These controls are not a production security certification.

Not claimed as complete or verified: real money movement, real provider/payment credentials, provider delivery, email/SMS delivery, complete operations reporting/reconciliation, hosted CI approval gates, cloud deployment, production backup scheduling, ARM64 runtime and cloud recovery. The live development database now contains migration 004 and one synthetic 125-minor-unit transfer.

## Demonstration scope

Use [DEMO_SCRIPT.md](DEMO_SCRIPT.md) for a 5–6 minute walkthrough of customer login, wallet, simulated transfer, transaction history, operations risk/audit evidence, and test results. Do not present `/customer` or `/operations` as completed dashboards and do not demonstrate unsupported provider or payment flows.
