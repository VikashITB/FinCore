# FinCore demonstration script (4–5 minutes)

This walkthrough demonstrates only flows present in the current source. All data is synthetic; no real money or credentials are used.

## 0:00–0:45 — Start and safety boundary

Run the API and web app using the README commands. Open the single Next.js route at `/`. Point out the “SIMULATION MODE” label and the synthetic login/dashboard. The frontend uses client-side views inside `/`; unsupported backend workflows are labeled rather than simulated.

## 0:45–1:30 — Customer login

Use `alice@demo.fincore` with password `demo`. The page calls `POST /api/v1/auth/login`; show the successful session and explain that the returned access token is a demo JWT. MFA is explicitly simulated.

## 1:30–2:30 — Read authenticated wallet data

After login, show the wallet overview and customer overview. The frontend calls `GET /api/v1/wallets` and `GET /api/v1/transactions` through TanStack Query and renders loading, empty and error states. The API marks wallet data as simulated.

## 2:30–3:45 — Transfer integrity flow

Call `POST /api/v1/transfers` with `wal_alice`, `wal_bob`, `amountMinor: 125`, `currency: "USD"`, and a unique `idempotencyKey`. The default server uses PostgreSQL, locks both wallets, inserts the transfer and ledger transaction, inserts one debit and one credit, updates balances, and commits atomically. Repeat the same key to demonstrate idempotency. Submit an amount larger than the balance to demonstrate `INSUFFICIENT_FUNDS`.

## 3:45–4:30 — Operations and authorization

Log in as `ops@demo.fincore` to show role-aware operations navigation, risk alerts and audit history calls. Attempt to transfer from `wal_bob` while authenticated as Alice and show the server-side `403` response. Risk analytics can be demonstrated separately with FastAPI `/v1/risk/analyze`.

## 4:30–5:00 — Evidence and limitations

Show the API/Python test output, frontend build, Playwright result, screenshot, and `docs/assessments/ASSESSMENT_MATRIX.md`. State clearly that live PostgreSQL integration tests, Docker runtime, webhooks, workers, refresh tokens, unsupported operations workflows, production deployment, and backup restoration are not verified in this checkout.

