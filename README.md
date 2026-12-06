# CloudLedger

Cloud financial operations and FinOps accountability platform.

CloudLedger helps finance and engineering teams understand cloud spend by account, team, service and owner. It brings budgets, allocation rules, cost trends, anomaly signals, forecasts and optimization work into a shared operating workflow.

## Technology
- React, TypeScript and Vite
- Node.js, Express and TypeScript
- MongoDB and Mongoose
- Zod configuration validation, Pino structured logging, Helmet and explicit CORS
- Vitest and Supertest
- Docker Compose and GitHub Actions

## Getting started
1. Copy `.env.example` to `.env` and adjust values.
2. Start MongoDB locally or run `docker compose up --build`.
3. Install dependencies with `npm install`.
4. Run `npm run dev` to start the API and web workspaces.

API liveness: `GET /api/health/live`; readiness: `GET /api/health/ready`.

## Milestones
- **Milestone 1 — Engineering foundation:** monorepo, validated configuration, secure API baseline, frontend shell, tests, Docker and CI.
- **Milestone 2 — FinOps operations:** tenant-scoped cloud accounts, aggregate cost imports, allocation rules, budgets, anomaly cases, forecasts, optimization recommendations and audit history.

CloudLedger does not connect to cloud provider accounts or modify infrastructure in these milestones. Provider credentials and infrastructure mutations require separate secure integrations and approvals.
