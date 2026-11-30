# ERD (logical)

```text
users 1---N wallets 1---N transfers N---1 wallets
                 \             /
                  \           /
                   ledger_entries N---1 ledger_transactions
users 1---N audit_logs
```

