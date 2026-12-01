# Phase 1 financial API integration test report

Date: 30 November 2026  
Repository: `C:\Users\ASUS\FinCore`

## Scope

The PostgreSQL-only acceptance suite is `apps/api/src/phase1.pg.integration.test.ts`. It covers beneficiaries, payment intents, simulated provider results, refunds, disputes and statements, with the existing transfer/reversal repository paths included in the implementation.

## Database safety

The suite requires `FINCORE_TEST_DATABASE_URL`. It refuses to run unless the database name begins with `fincore_test_` or `fincore_ci_`; development database `fincore` and production-like targets are rejected. Tests use synthetic IDs and clean only records created with the `phase1-` prefix plus the temporary finance test user.

Required setup:

```powershell
$env:FINCORE_TEST_DATABASE_URL="postgresql://fincore:fincore@localhost:5432/fincore_test_phase1"
$env:INTERNAL_SERVICE_SECRET="test-internal-secret"
```

Apply migrations to that isolated database before running the suite. Do not point it at the development or production database.

## Execution result

Updated 30 November 2026. Fresh isolated database `fincore_ci_submission_20261130` was created; migrations 001–004 were applied sequentially. The complete API/PostgreSQL run reported:

```text
Phase 1 PostgreSQL suite: 7 passed
Existing PostgreSQL suite: 4 passed
Total API/PostgreSQL tests: 26 passed, 0 skipped
```

The run did not touch the development or production database.

## Coverage included

- Beneficiary CRUD, deactivation, duplicate/self/invalid destination and ownership checks.
- Payment-intent creation, idempotency, confirmation/cancellation and provider-secret behavior.
- Successful provider credit ledger pairing and terminal-state protection.
- Finance-only refund authorization and compensating ledger pairing.
- Dispute creation, ownership, role transition protection and no-balance-mutation behavior.
- Statement ownership boundaries.

The remaining required concurrency, migration-freshness and full refund/reversal matrix must be executed against an isolated PostgreSQL test database before Assessment 02 can be marked fully verified.

## Reproduction

```powershell
$env:FINCORE_TEST_DATABASE_URL="postgresql://fincore:fincore@localhost:5432/fincore_test_phase1"
$env:INTERNAL_SERVICE_SECRET="test-internal-secret"
npm.cmd run test:api:stable
```

The database must contain migrations `001_initial.sql`, `002_seed.sql`, `003_financial_api.sql`, and `004_identity_integrations.sql`. The submission pass used Docker PostgreSQL and `fincore_ci_submission_20261130` only.
