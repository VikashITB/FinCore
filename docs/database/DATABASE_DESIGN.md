# Database design

`infra/postgres/001_initial.sql` defines users, wallets, transfers, ledger transactions, immutable ledger entries and audit logs. `transfers.idempotency_key` is unique. Ledger entries reference a ledger transaction and only allow positive amounts and debit/credit directions. Financial corrections are intended to be compensating transfers; deletion is not part of the domain API.

The migration is executable by PostgreSQL 16 and enables `pgcrypto` for UUID generation. The API uses `SELECT ... FOR UPDATE` on both wallets in deterministic ID order. A database trigger rejects ledger-entry mutation; service-level posting always inserts one debit and one credit before commit.

