# API guide

The current API exposes `GET /health`, `POST /api/v1/auth/login`, `GET /api/v1/me`, `GET /api/v1/wallets`, `GET /api/v1/transactions`, `POST /api/v1/transfers`, `GET /api/v1/risk/alerts`, and `GET /api/v1/admin/audit`. Bearer access tokens are returned by login. Transfer amounts are integer minor units, for example `1250` means `$12.50`. Send an `idempotencyKey` of at least eight characters. Errors use `{error:{code,message}}`.

The local provider, MFA and notification adapters are simulated. OpenAPI generation and the complete Postman collection remain backlog items.

