# CloudLedger

Cloud financial operations and FinOps accountability platform.

CloudLedger helps finance and engineering teams understand cloud spend by account, team, service and owner. It brings budgets, allocation rules, cost trends, anomaly cases, baseline forecasts and optimization work into a shared operating workflow.

## Technology
- React, TypeScript and Vite
- Node.js, Express and TypeScript
- MongoDB and Mongoose
- Zod validation, Pino structured logging, Helmet and explicit CORS
- Scrypt password hashing, signed access tokens and rotating opaque refresh sessions
- Vitest and Supertest
- Docker Compose and GitHub Actions

## Getting started
1. Copy `.env.example` to `.env`; set a random `JWT_SECRET` (at least 32 characters) for production.
2. Start MongoDB locally or run `docker compose up --build`.
3. Run `npm install`.
4. Run `npm run dev` to start the API and web workspaces.

## Milestones
- **Milestone 1:** MERN TypeScript foundation, API security baseline, tests, Docker and CI.
- **Milestone 2:** tenant-scoped cloud accounts, bounded aggregate cost imports, allocation rules, budgets, anomaly cases, deterministic forecasts, optimization recommendations and audit history.\n- **Milestone 3:** optimization-linked savings submissions, baseline-versus-observed calculations, separate-member review, verified savings summaries by currency and auditable decisions.\n- **Milestone 4:** cloud commitment inventory and coverage/utilization reporting, expiry-aware lifecycle controls, and currency-separated business unit economics.

## Data and security boundaries
- Tenant IDs come only from authenticated membership; client-provided organization IDs are not trusted.
- Cost amounts are stored as integer minor currency units and currency codes are kept separate.
- Cost ingestion accepts bounded aggregate line records; it does not upload files or connect to cloud billing APIs.
- Anomaly severity is a deterministic variance band derived from supplied current/baseline amounts.
- Forecasts use a documented observed-daily-average baseline, not an ML prediction.
- Recommendations are workflow records; CloudLedger does not execute infrastructure changes.
- Frontend tokens are stored in sessionStorage; production should use Secure, HttpOnly, SameSite refresh cookies with CSRF protection.

## Milestone 3 — savings realization and verification

- Submit actual savings outcomes against accepted optimization recommendations, with baseline, target, realized amount, period and verification method.
- Store secure evidence references only; no evidence files are uploaded or copied.
- Support reviewer verification/rejection with decision notes and audit events.
- Report target, reported and verified savings totals and verified attainment.
- Verification is an internal review workflow based on supplied evidence references, not independent cloud billing validation.
