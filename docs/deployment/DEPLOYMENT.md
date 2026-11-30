# Deployment

`docker compose up --build` starts PostgreSQL, Redis, the API and risk service. The web app can be started with `npm run dev -w apps/web` or added as a production image following the API multi-stage Dockerfile pattern. Set all secrets through the environment or a secret manager; never commit `.env`.

No cloud deployment is claimed. Production requires HTTPS termination, private database networking, health probes, protected CI environments, and a reviewed migration process.

The Oracle Ubuntu ARM64 preparation, Caddy configuration, private networking, deployment script, and ARM verification commands are documented in [ORACLE_FREE_DEPLOYMENT.md](ORACLE_FREE_DEPLOYMENT.md).

