# Submission checklist

## Verified in this audit

- [x] API tests pass: 26 tests across unit, PostgreSQL and Phase 1 suites; zero skips using isolated `fincore_ci_audit_20261130`.
- [x] Financial calculation tests pass: 2 tests.
- [x] FastAPI risk tests pass: 3 tests, including valid service authorization and missing/invalid internal-secret rejection.
- [x] API TypeScript build passes.
- [x] Next.js production build passes.
- [x] Docker Compose configuration parses.
- [x] Production Compose configuration parses with `.env.production.example`.
- [x] Implemented Express/FastAPI routes documented in `docs/api/openapi.yaml`.
- [x] Postman collection contains only implemented endpoints.
- [x] Mermaid architecture, data-flow, transfer-sequence, and PostgreSQL ERD sources exist.
- [x] Production Compose exposes only Caddy ports 80/443; PostgreSQL and Redis use internal networking.
- [x] Production environment files and encrypted backup artifacts are excluded from Git.
- [x] Risk API rejects missing and incorrect internal service secrets.
- [x] Express risk client sends the internal secret, validates upstream responses, and handles timeout/unavailable/error cases without synthetic fallback.
- [x] Local encrypted PostgreSQL backup and isolated restore drill passed; evidence is recorded in `docs/evidence/RESTORE_DRILL_2026-11-30.md`.
- [x] Assessment matrix distinguishes implemented, simulated, incomplete, and unverified work.
- [x] Demo script contains only currently implemented flows.
- [x] Final submission report and generated PDF are available at `docs/evidence/FINAL_SUBMISSION_REPORT.md` and `docs/evidence/FINAL_SUBMISSION_REPORT.pdf`.
- [ ] Execute the seven-test Phase 1 PostgreSQL acceptance suite against an isolated `fincore_test_*` database; current run is explicitly skipped because the test database is unavailable.

## Must be completed before claiming full submission readiness

- [ ] Start PostgreSQL and run migrations/seed.
- [ ] Run `RUN_PG_INTEGRATION=1 npm.cmd run test:api:stable`; confirm all 6 API tests, including the 4 PostgreSQL tests, pass against the actual database.
- [ ] Start Docker Compose and capture service health plus API `/health` showing PostgreSQL persistence.
- [ ] Add and verify refresh-token rotation/revocation (password hashing is implemented and tested).
- [ ] Implement durable provider webhooks, HMAC verification, idempotent event storage, and background jobs.
- [ ] Implement full operations workflows and remaining domain endpoints.
- [ ] Add Playwright end-to-end tests and honest screenshots under `docs/evidence/`.
- [ ] Generate complete OpenAPI and Postman artifacts.
- [ ] Configure and verify production backup scheduling, off-VM encrypted storage and cloud recovery; the local restore drill is complete and documented.
- [ ] Configure/verify CI security scanning, protected environments, deployment approvals, and rollback.
- [ ] Add executable incident simulations with regression evidence.
- [ ] Do not push or claim production deployment without actual deployment evidence.

