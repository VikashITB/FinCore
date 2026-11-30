# System architecture

Editable source: [`SYSTEM_ARCHITECTURE.mmd`](SYSTEM_ARCHITECTURE.mmd).

```mermaid
flowchart LR
    Browser[Browser] --> Caddy[Caddy HTTPS]
    Caddy --> Web[Next.js]
    Caddy --> API[Express API]
    API --> DB[(PostgreSQL)]
    API --> Redis[(Redis)]
    API --> Risk[FastAPI risk service]
```

The web application calls the versioned Express API. The API owns authentication, authorization, wallets, transfers and the ledger boundary. PostgreSQL is the intended system of record; the current local adapter is an in-memory demonstration store. Redis is reserved for retry-safe background jobs. FastAPI is an independently deployable risk signal service.

Financial effects use integer minor currency units. A transfer creates one debit and one credit entry in the same logical operation and is deduplicated by idempotency key. Production wiring must place those writes inside a PostgreSQL transaction with row locks.

