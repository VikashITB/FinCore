# FinCore Loom walkthrough (5–6 minutes)

Use synthetic accounts and synthetic data only. Do not present `/customer` or `/operations` as dashboards, and do not demonstrate real provider, webhook, refund, reversal, MFA or cloud workflows.

## 0:00–0:35 — Boundary and setup

Open `/` and show `SIMULATION MODE`. State that no real money or provider credentials are involved.

## 0:35–1:25 — Customer login

Use `alice@demo.fincore` / `demo`. Confirm live login succeeds and show the synthetic customer session.

## 1:25–2:15 — Wallet

Open Overview and Wallets. Show synthetic available/ledger balances and wallet status.

## 2:15–3:25 — Simulated transfer

Submit `125` cents from Alice to Bob. Show the reference, idempotency-backed confirmation and synthetic wording.

## 3:25–4:05 — Transaction history

Open Transactions and show the returned rows/detail view.

## 4:05–5:00 — Operations

Sign out and use `ops@demo.fincore` / `demo`. Show Risk alerts and Audit history. Explain that risk output is heuristic only.

## 5:00–5:45 — Evidence and close

Show 26 API/PostgreSQL passed, 7 Python passed, 4 Playwright passed, build/lint passed and Docker health. State that cloud, real providers and hosted CI remain unverified.
