# PostgreSQL ERD

The editable source is [`docs/architecture/POSTGRES_ERD.mmd`](../architecture/POSTGRES_ERD.mmd). It reflects the tables and foreign keys in `infra/postgres/001_initial.sql`; it does not invent refresh-token, provider-event, or dispute tables that are not present in the migration.

```mermaid
erDiagram
    USERS ||--o{ WALLETS : owns
    USERS ||--o{ BENEFICIARIES : creates
    WALLETS ||--o{ BENEFICIARIES : receives
    WALLETS ||--o{ TRANSFERS : source
    WALLETS ||--o{ TRANSFERS : destination
    LEDGER_TRANSACTIONS ||--o{ LEDGER_ENTRIES : contains
    USERS ||--o{ AUDIT_LOGS : acts
```

