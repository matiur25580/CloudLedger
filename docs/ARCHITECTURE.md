# CloudLedger architecture — Milestone 1

## Workspaces
- `apps/web`: React, TypeScript and Vite FinOps workspace.
- `apps/api`: Express, TypeScript and Mongoose API.
- `docs`: architecture and delivery notes.

## Foundation
- Environment configuration is validated before API startup.
- MongoDB connection and graceful shutdown are explicit.
- Helmet, explicit CORS, bounded JSON parsing and redacted Pino logging are enabled.
- Liveness and readiness endpoints are separate.
- API errors use a stable JSON envelope.
- CI checks type safety, tests, production dependency vulnerabilities and builds.
- Docker Compose provides MongoDB, API and static frontend services.

## Product boundaries
The foundation contains no cloud provider credentials, provider integrations, cost ingestion, budget enforcement, forecasting or infrastructure mutation. Milestone 2 introduces tenant-scoped FinOps records and controlled aggregate cost data.
