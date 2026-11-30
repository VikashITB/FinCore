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

The suite was added and compiled, but no isolated PostgreSQL database was available in this checkout. The explicit test run reported:

```text
Phase 1 PostgreSQL tests skipped: set FINCORE_TEST_DATABASE_URL to an isolated fincore_test_* or fincore_ci_* database.
Phase 1 PostgreSQL suite: 7 skipped
Existing PostgreSQL suite: 4 skipped
Existing API tests: 12 passed
```

No PostgreSQL financial acceptance test is claimed as passed by this report.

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

The database must contain migrations `001_initial.sql`, `002_seed.sql` and `003_financial_api.sql`. Docker runtime, PostgreSQL availability and migration execution were not available during this audit.
