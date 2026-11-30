# API guide

The implemented Express and FastAPI contracts are in [`openapi.yaml`](openapi.yaml), with runnable examples in [`postman/FinCore.postman_collection.json`](../../postman/FinCore.postman_collection.json).

The current Express API exposes `GET /health`, `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `POST /api/v1/auth/password`, `GET /api/v1/me`, `GET /api/v1/wallets`, `GET /api/v1/transactions`, `POST /api/v1/transfers`, `GET /api/v1/risk/alerts`, and `GET /api/v1/admin/audit`. FastAPI exposes `/health`, `/ready`, `/v1/risk/analyze`, and `/v1/risk/customer/{customer_id}`. Bearer access tokens are returned by login. Transfer amounts are integer minor units, for example `1250` means `$12.50`. Send an `idempotencyKey` of at least eight characters. Errors use `{error:{code,message}}`.

The Express risk-alert route is backed by `apps/api/src/risk-client.ts`: it maps the authenticated operations view's transaction data to `POST ${PYTHON_SERVICE_URL}/v1/risk/analyze`, sends `X-Internal-Secret`, validates the response, and returns a 503 without synthetic fallback when the risk service is unavailable. The direct FastAPI customer-summary endpoint remains an internal service contract and is not called by the frontend. The internal secret is never used by the frontend or returned in API responses.

The local provider, MFA and notification adapters are simulated. The OpenAPI and Postman artifacts are maintained documentation rather than generated artifacts; they cover the implemented routes only.

