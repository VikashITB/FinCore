# Assessment 01 — Financial Customer Frontend

## Status

IMPLEMENTED — NOT FULLY VERIFIED.

## Working routes/views

The App Router currently has one route, `/`, with client-side role-aware views rather than separate URL routes. It now provides:

- Login with React Hook Form/Zod validation and API authentication.
- Customer overview with API-backed wallets and transactions.
- Wallet overview with available and ledger balances.
- Transfer form, validation, API submission, idempotency key, success receipt, and error states.
- Transaction history with loading/empty states and transaction-detail modal.
- Profile/security view with API-backed password change.
- Beneficiaries, statements, and disputes navigation with explicit backend-support-pending states.
- Operations overview, risk alerts, and audit history for roles authorized by the backend.
- Explicit pending states for reconciliation and financial reports because no supporting API endpoints exist.
- Responsive desktop/mobile sidebar, accessible labels, status pills, loading skeletons, error/success states, and simulation-mode labeling.

## Actual API integrations

Connected to `POST /api/v1/auth/login`, `GET /api/v1/me` indirectly through the session model, `GET /api/v1/wallets`, `GET /api/v1/transactions`, `POST /api/v1/transfers`, `POST /api/v1/auth/password`, `GET /api/v1/risk/alerts`, and `GET /api/v1/admin/audit`. Unauthorized API errors clear the session and return the user to login. The frontend does not fabricate unsupported beneficiary, statement, dispute, reconciliation, refund, reversal, customer lookup, or payment-event data.

## Evidence

- `npm.cmd run build -w apps/web`: passed.
- `npm.cmd run lint -w apps/web`: passed with the checked-in ESLint configuration.
- Playwright login/validation and mobile responsive journeys: 2 passed.
- Genuine screenshots: `docs/evidence/screenshots/login.png` and `docs/evidence/screenshots/login-mobile.png`.
- API-dependent dashboard and transfer journeys require the Express/PostgreSQL stack and were not captured in this environment.

## Known limitations

There are no separate Next.js URL routes, no frontend unit-test suite, no real logout endpoint/refresh-token flow, and no backend support for most listed operations workflows. The repository has no ESLint configuration; Next’s lint command opens its interactive setup prompt, so lint is not claimed as passed.

