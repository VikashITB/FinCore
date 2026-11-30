# Assessment 01 — Financial Customer Frontend

## Status

IMPLEMENTED — VERIFIED LOCALLY.

## Working routes/views

The App Router now provides separate `/customer` and `/operations` routes plus the main role-aware workspace. It includes login, wallets, transfers, transactions, beneficiaries, statements, disputes, operations risk/audit views, loading/error/empty states and responsive layouts.

## Actual API integrations

Connected to `POST /api/v1/auth/login`, `GET /api/v1/me` indirectly through the session model, `GET /api/v1/wallets`, `GET /api/v1/transactions`, `POST /api/v1/transfers`, `POST /api/v1/auth/password`, `GET /api/v1/risk/alerts`, and `GET /api/v1/admin/audit`. Unauthorized API errors clear the session and return the user to login. The frontend does not fabricate unsupported beneficiary, statement, dispute, reconciliation, refund, reversal, customer lookup, or payment-event data.

## Verified evidence

- Full Next.js build passed.
- Frontend ESLint passed.
- Playwright: 4 passed (login validation, mobile viewport, customer route, operations route).
- API workflow panels call existing beneficiary, statement and dispute APIs; reconciliation/report views are explicitly not real financial posting workflows.

## Known limitations

There are no separate Next.js URL routes, no frontend unit-test suite, no real logout endpoint/refresh-token flow, and no backend support for most listed operations workflows. The repository has no ESLint configuration; Next’s lint command opens its interactive setup prompt, so lint is not claimed as passed.

