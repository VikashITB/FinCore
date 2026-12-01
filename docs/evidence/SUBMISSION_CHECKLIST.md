# FinCore submission checklist

## Verified in this pass

- [x] Safe custom-format backup created before development migration.
- [x] Migration 004 applied additively to existing Docker development database; migration 001–003 data was preserved.
- [x] Development migration baseline preserved: 3 users, 2 wallets, 38 ledger entries before the live demo transfer.
- [x] Live synthetic transfer completed; post-transfer development state is 3 users, 2 wallets, 40 ledger entries.
- [x] Customer and operations demo logins return 200 with access and refresh tokens.
- [x] Migrations 001–004 apply sequentially to fresh isolated database `fincore_ci_submission_20261130`.
- [x] API/PostgreSQL suite: 26 passed, 0 skipped.
- [x] Python suite: 7 passed.
- [x] Playwright: 4 passed.
- [x] Frontend lint and API/Next.js builds pass.
- [x] Docker Compose config passes and all services are healthy or running.
- [x] Incident scenarios execute locally.

## Remaining blockers

- [ ] Hosted GitHub CI, branch protection, approval gates and rollback are externally unverified.
- [ ] Oracle/cloud deployment, public URL, HTTPS, ARM64 build and cloud recovery require credentials/infrastructure.
- [ ] Real payment, email and SMS providers are not connected; behavior remains synthetic/local.

## Scope cautions

- No data was dropped or reset in the development database.
- No cloud deployment or real provider connection is claimed.
- Synthetic MFA, provider events and notification delivery must not be presented as production capabilities.
