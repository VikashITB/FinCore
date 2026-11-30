# Backup and recovery

Use encrypted, access-controlled PostgreSQL snapshots and test restores in an isolated environment. Record backup age, migration version and restore verification. A local rehearsal is: `pg_dump --format=custom --file=fincore.dump $DATABASE_URL`, restore into a disposable database, run ledger balance checks, then remove the disposable database. Actual backups are not executed by this repository.

