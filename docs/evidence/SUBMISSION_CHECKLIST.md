# Submission checklist

## Verified in this audit

- [x] API unit tests pass: 2 tests.
- [x] Financial calculation tests pass: 2 tests.
- [x] FastAPI risk tests pass: 1 test.
- [x] API TypeScript build passes.
- [x] Next.js production build passes.
- [x] Docker Compose configuration parses.
- [x] Assessment matrix distinguishes implemented, simulated, incomplete, and unverified work.
- [x] Demo script contains only currently implemented flows.

## Must be completed before claiming full submission readiness

- [ ] Start PostgreSQL and run migrations/seed.
- [ ] Run `RUN_PG_INTEGRATION=1 npm.cmd run test:api:stable`; confirm all 6 API tests, including the 4 PostgreSQL tests, pass against the actual database.
- [ ] Start Docker Compose and capture service health plus API `/health` showing PostgreSQL persistence.
- [ ] Add and verify refresh-token rotation/revocation and password hashing.
- [ ] Implement durable provider webhooks, HMAC verification, idempotent event storage, and background jobs.
- [ ] Implement full operations workflows and remaining domain endpoints.
- [ ] Add Playwright end-to-end tests and honest screenshots under `docs/evidence/`.
- [ ] Generate complete OpenAPI and Postman artifacts.
- [ ] Verify backup/restore and document evidence.
- [ ] Configure/verify CI security scanning, protected environments, deployment approvals, and rollback.
- [ ] Add executable incident simulations with regression evidence.
- [ ] Do not push or claim production deployment without actual deployment evidence.

