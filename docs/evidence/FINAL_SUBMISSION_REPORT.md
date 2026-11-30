# Project 02 — FinCore

## Digital Wallet, Ledger & Payment Processing Platform

**Track:** FinTech / Digital Banking (synthetic educational system)  
**Repository:** [github.com/VikashITB/FinCore](https://github.com/VikashITB/FinCore)  
**Submission date:** 30 November 2026  

> FinCore is a simulated wallet and ledger platform. It does not process real money, connect to real banking providers, or store real payment credentials.

## Executive summary

FinCore demonstrates a working vertical slice for authenticated wallet access, PostgreSQL-backed transfers, double-entry ledger posting, operational risk signals and a responsive Next.js interface. The API is Express/TypeScript, the authoritative store is PostgreSQL, Redis is reserved in the container architecture, and the risk service is FastAPI with internal-secret authentication.

Implemented evidence includes bcrypt password hashing, JWT authentication, RBAC and customer resource authorization, PostgreSQL repositories, atomic transfer logic, idempotency, immutable ledger protection, Python Decimal calculations, typed Express-to-FastAPI risk integration, Docker configuration, OpenAPI/Postman artifacts, architecture diagrams and a local encrypted backup/restore drill.

This is not a claim that all 15 assessments or production deployment are complete. Several domain workflows are simulated or absent, PostgreSQL integration tests were not reproducible in the final Windows environment, Docker runtime access was unavailable, and no Oracle VM, public URL, HTTPS issuance or production recovery operation was verified.

## Project architecture

The system consists of:

- Next.js App Router frontend with customer and role-aware operations views.
- Express API with JWT bearer authentication, RBAC, validation and service orchestration.
- PostgreSQL as the persistent source of truth for users, wallets, transfers and ledger data.
- Redis service reserved for future jobs/cache integration.
- FastAPI risk analytics service on a private service network.
- Caddy reverse proxy for the prepared production topology.
- Docker Compose for local and production-oriented service definitions.

Architecture sources:

- [System architecture](../architecture/SYSTEM_ARCHITECTURE.mmd)
- [Service/data flow](../architecture/DATA_FLOW.mmd)
- [Transfer sequence](../architecture/TRANSFER_SEQUENCE.mmd)
- [PostgreSQL ERD](../architecture/POSTGRES_ERD.mmd)
- [Database design](../database/DATABASE_DESIGN.md)
- [Oracle deployment preparation](../deployment/ORACLE_FREE_DEPLOYMENT.md)

## Implemented features

- Synthetic customer login and operations-role login.
- Bcrypt password hashing for registration, login and password changes.
- JWT access tokens and server-enforced roles.
- Wallet and transaction reads through PostgreSQL-backed `PgStore`.
- Atomic transfer posting with deterministic wallet locking, balance checks and idempotency.
- Paired debit/credit ledger entries and immutable posted-entry protection in the schema.
- Decimal-based financial calculation examples and tests.
- Express-to-FastAPI risk analysis with `X-Internal-Secret`, timeout handling and response validation.
- Persisted audit route and role-aware operations UI.
- Responsive frontend screens for login, overview, wallets, transfers and transactions.
- Docker Compose, production Dockerfiles, Caddy routing and private internal networking.
- Encrypted PostgreSQL backup and isolated restore-test scripts.
- GitHub Actions workflow for Node and Python checks.

Beneficiaries, statements, disputes, refunds, reversals, reconciliation, durable provider webhooks, background jobs, MFA and refresh-token rotation are not complete workflows in this repository.

## Assessment-wise completion matrix

The statuses below use only the requested categories: `IMPLEMENTED`, `PARTIALLY IMPLEMENTED`, `SIMULATED`, `NOT IMPLEMENTED`, and `NOT VERIFIED`.

| # | Assessment | Status | Evidence and remaining gap |
|---:|---|---|---|
| 01 | Financial customer frontend | IMPLEMENTED | Responsive login, wallet, transfer, transaction and profile views exist; Playwright login/responsive tests passed. API-dependent journeys and all requested domain screens are not complete. |
| 02 | Financial REST APIs | IMPLEMENTED | Beneficiary, payment-intent, refund, reversal, dispute and statement routes were added with PostgreSQL migration support, role/ownership checks, idempotency and compensating-ledger paths. Live PostgreSQL integration and the full required endpoint test matrix remain to be executed. |
| 03 | Double-entry ledger database | IMPLEMENTED | PostgreSQL migrations, `PgStore`, paired entries, locks, idempotency and immutable-entry trigger exist; the new payment/refund/reversal migration is additive. Live integration execution was not reproduced in the final environment. |
| 04 | Identity and authorization | PARTIALLY IMPLEMENTED | Bcrypt, JWT, RBAC and resource authorization are implemented. Refresh-token rotation, revocation, MFA, reauthentication and persistent sessions are absent. |
| 05 | Python financial calculations | PARTIALLY IMPLEMENTED | Decimal fee and interest functions have two passing tests. Broader statements, reconciliation, interfaces and benchmarks are absent. |
| 06 | FastAPI risk analytics | IMPLEMENTED | FastAPI validation, internal-secret guard, heuristics and Express client integration are tested. Live container networking and broader analytics are not verified. |
| 07 | Transfer consistency engine | IMPLEMENTED | PostgreSQL path implements atomic transactions, locks, funds protection, idempotency and balanced postings. Live concurrency and rollback evidence are not available in the final environment. |
| 08 | Payment and notification integrations | SIMULATED | Provider, email and SMS modes are simulated; durable webhooks, HMAC verification and background jobs are absent. |
| 09 | Containerized financial stack | NOT VERIFIED | Compose and production configuration parse, but Docker daemon access prevented runtime, build and health verification. |
| 10 | Git and change governance | PARTIALLY IMPLEMENTED | Pull-request and migration guidance exists; CODEOWNERS, issue templates and branch-protection evidence are absent. |
| 11 | Secure financial CI/CD | PARTIALLY IMPLEMENTED | Basic GitHub Actions checks exist. Security scanning, image publishing, approval gates, staging and rollback automation are absent. |
| 12 | Ledger and payment testing | PARTIALLY IMPLEMENTED | API, Python, risk and frontend tests exist; PostgreSQL integration, webhook, worker, rollback and broad invariant coverage are incomplete or skipped. |
| 13 | Financial API contracts | IMPLEMENTED | OpenAPI and Postman artifacts cover implemented Express/FastAPI routes. They are maintained artifacts, not generated from a live service. |
| 14 | Secure deployment and recovery | NOT VERIFIED | Deployment configuration and encrypted backup scripts exist. The local restore drill passed, but Oracle deployment, ARM64 builds, HTTPS, scheduling, off-VM storage and cloud recovery are unverified. |
| 15 | Incident simulation | PARTIALLY IMPLEMENTED | Runbook material exists; executable simulations and structured recovery evidence are absent. |

## Testing and verification

The following results are actual repository checks or recorded execution evidence available for this submission:

| Area | Command/evidence | Result |
|---|---|---|
| API | `npm.cmd run test:api:stable` | 12 passed; 4 PostgreSQL tests skipped because `DATABASE_URL`/`RUN_PG_INTEGRATION` was unavailable. |
| API build | `npm.cmd run build` | Express TypeScript build passed. |
| Next.js build | `npm.cmd run build` | Production build passed. |
| Frontend lint | `npm.cmd run lint -w apps/web` | Passed. |
| Financial calculations | `python -m pytest -p no:cacheprovider services/financial-calculations/test_calculations.py` | 2 passed. |
| Risk API | `python -m pytest -p no:cacheprovider services/risk-api/test_main.py` | 3 passed. |
| Frontend | Playwright login validation and mobile responsive journeys | 2 passed; screenshots retained. |
| Compose | `docker compose ... config --quiet` | Local and production configuration parsing passed. |
| Git hygiene | `git diff --check` | Passed, with normal Windows line-ending warnings. |
| PostgreSQL restore | [Restore drill evidence](RESTORE_DRILL_2026-11-30.md) | Encrypted backup and isolated restore passed: 3 users, 2 wallets, 30 ledger entries. |
| Phase 1 PostgreSQL acceptance | [Integration test report](PHASE1_INTEGRATION_TEST_REPORT.md) | 7 tests added; explicitly skipped because no isolated `FINCORE_TEST_DATABASE_URL` was available. |
| Docker runtime | `docker info` | Blocked by named-pipe access: `permission denied ... docker_engine`. |
| GitHub Actions | `.github/workflows/ci.yml` | Workflow exists; no independently verified hosted run is claimed. |

The four PostgreSQL integration tests cover successful transfer persistence and ledger balance, insufficient-funds protection, duplicate idempotency keys and cross-customer authorization. They were skipped in the final local run because no valid test database was available.

## Security and reliability

- Passwords are stored as bcrypt hashes and are not returned by public user serializers.
- JWT access tokens are used with server-side role and resource authorization.
- FastAPI requires `X-Internal-Secret`; the secret is container/backend-only and is not exposed to the frontend.
- Production Compose requires secrets through environment interpolation and exposes only Caddy ports 80/443.
- PostgreSQL transfer logic uses transactions and row locking.
- Idempotency is persisted and constrained by the database.
- Posted ledger entries are protected by schema-level immutability logic.
- Backup output is encrypted with GPG AES-256, and restore testing targets an isolated database.

These controls do not constitute a full production security certification. Rate limiting, MFA, refresh-token lifecycle, hosted secret management and production monitoring remain incomplete.

## Backup and restore evidence

On 30 November 2026, a local development PostgreSQL restore drill created an encrypted custom-format backup, verified GPG AES-256 encryption/decryption, and restored the backup into `fincore_restore_test_20261130103655`.

Verified counts were 3 users, 2 wallets and 30 ledger entries. Temporary restore database cleanup was verified, the backup artifact was Git-ignored, and the original development database was not modified. The temporary encryption passphrase was removed after the test.

This is local evidence only. Oracle production backup scheduling, off-VM encrypted storage, retention operations and cloud recovery remain pending and require securely managed persistent key storage.

## Deployment status

Production preparation includes Dockerfiles, `docker-compose.production.yml`, Caddy routing, private PostgreSQL/Redis/Risk networking, environment validation, deployment scripts and backup/restore procedures. No cloud resources were provisioned.

No public cloud deployment, Oracle VM, live URL, HTTPS certificate issuance, ARM64 image build or production database operation is claimed. A live URL is optional for this submission and is not treated as a missing implementation requirement.

## Screenshots and demonstration

Existing screenshots are genuine application evidence:

![Customer dashboard](screenshots/customer-dashboard.png)

*Customer dashboard showing simulation mode and wallet activity.*

![Transfer form](screenshots/transfer-form.png)

*Transfer form with simulated wallet flow and API-oriented confirmation language.*

![Successful transfer](screenshots/successful-transfer.png)

*Successful transfer evidence captured from the application.*

Additional login screenshots are available as [login.png](screenshots/login.png) and [login-mobile.png](screenshots/login-mobile.png). The [demo script](DEMO_SCRIPT.md) describes a 4–5 minute walkthrough of working flows only. No recording is claimed.

## Known limitations and future improvements

- Refresh-token rotation/revocation and persistent sessions.
- MFA, password recovery and reauthentication.
- Beneficiary, statements, disputes, refunds, reversals and reconciliation workflows.
- Durable provider webhooks, HMAC validation, event persistence and background jobs.
- Full operations lookup, payment-event, reporting and incident workflows.
- PostgreSQL integration, concurrency and rollback execution in the final environment.
- Docker runtime, production image and ARM64 verification.
- Oracle deployment, HTTPS, monitoring, scheduled backups, off-VM storage and recovery.
- CI security scanning, protected environments, deployment approvals and rollback.

## Conclusion

FinCore provides a credible, tested educational vertical slice for a simulated wallet and ledger platform. Its strongest verified areas are the API unit/authentication surface, password security, risk-service contract, frontend build, financial calculation examples and local encrypted restore drill. It should be submitted with the limitations above clearly stated rather than represented as a complete production banking platform or complete implementation of all 15 assessments.
