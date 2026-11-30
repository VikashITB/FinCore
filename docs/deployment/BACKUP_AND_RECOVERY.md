# Backup and recovery

Use encrypted, access-controlled PostgreSQL snapshots and test restores in an isolated environment. Record backup age, migration version and restore verification. The repository provides `scripts/backup-postgres.sh` and `scripts/restore-test.sh`; the latter creates a separate database and never restores over production. Actual production backups and restores are not executed by this repository. See [ORACLE_FREE_DEPLOYMENT.md](ORACLE_FREE_DEPLOYMENT.md) for retention and VM procedures.

