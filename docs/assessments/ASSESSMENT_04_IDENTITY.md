# Assessment 04 — Financial Identity and Authorization

## Status

IMPLEMENTED — WITH SYNTHETIC MFA.

## Implemented

- bcrypt password hashing with cost factor 12 via `apps/api/src/passwords.ts`.
- Hashed deterministic demo seed credentials in `infra/postgres/002_seed.sql` and the isolated test adapter.
- Safe bcrypt verification during login.
- Registration and authenticated password-change routes hash passwords before persistence.
- Public user responses exclude `passwordHash`.
- JWT access tokens, RBAC middleware, and customer wallet resource authorization remain in place.
- Refresh-token rotation/revocation.
- PostgreSQL session hashes.
- Local rate limiting.
- Password recovery.
- MFA challenge/verification tables and sensitive-action challenge endpoints.

MFA is a synthetic/local adapter only: it does not call an external authenticator or SMS provider and must not be represented as production MFA. The mock recovery and notification adapters do not deliver real email/SMS.

## Evidence

`apps/api/src/app.test.ts` has 7 passing tests covering login, password hashing/change, response redaction and insufficient-funds behavior. The isolated 26-test PostgreSQL/API suite passed. Migration 004 was applied additively after backup to the Docker development database; customer and operations demo logins now pass.

## Not complete

Real MFA, sensitive-action reauthentication, and production secret management are not implemented. The MFA field in the login response remains explicitly simulated and must not be treated as real MFA.

