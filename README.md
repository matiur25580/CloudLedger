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


---

## Enterprise project guide

### Product positioning
Cloud finance and engineering teams manage cost allocation, budgets, anomaly review, forecasting assumptions and savings verification.

### Capability map
- FinOps command center
- Cloud account inventory
- Cost import and allocation
- Budget ownership workspace
- Spend trend analysis
- Anomaly investigation queue
- Baseline forecast scenarios
- Optimization opportunity register
- Savings verification review
- Commitment coverage and utilization
- Business unit unit-economics view
- FinOps audit and reporting

### Architecture and engineering approach
Build on the repository's existing React, TypeScript, Express and MongoDB/Mongoose foundation. Keep domain rules and authorization in the API, validate untrusted input at boundaries, and preserve tenant scope and auditable workflow decisions where implemented.

### Security and operational guidance
- Keep production secrets outside source control; use managed secret injection and HTTPS.
- Apply least privilege, bounded pagination, validated lifecycle transitions and server-side authorization.
- Treat the frontend as a user-experience layer, not a security boundary.
- The feature and integration boundaries documented in the milestone notes remain authoritative.

### Quality gates
Run the repository's documented typecheck, test, lint/format and build commands before release. Verify CI against the exact commit being reviewed.

### Industry-aligned roadmap candidates
Potential future investments include SSO/MFA, lifecycle-based provisioning, event-driven integrations with retry/idempotency contracts, richer observability and service objectives, accessibility verification, retention controls, recovery exercises and threat-model review. These are candidates, not claims of delivered functionality.

## Illustrative dashboard gallery
The 12 dashboard concepts below are arranged in a **single vertical column**. All records, counts and chart values are fictional sample data. These are illustrative mockups, not captured product screenshots, live metrics or proof that every pictured workflow is implemented.

![CloudLedger — 12 illustrative dashboard concepts](docs/assets/dashboard-gallery.svg)

1. **FinOps command center** — A concept view showing the workflow context, operational signals and review priorities for finops command center.
2. **Cloud account inventory** — A concept view showing the workflow context, operational signals and review priorities for cloud account inventory.
3. **Cost import and allocation** — A concept view showing the workflow context, operational signals and review priorities for cost import and allocation.
4. **Budget ownership workspace** — A concept view showing the workflow context, operational signals and review priorities for budget ownership workspace.
5. **Spend trend analysis** — A concept view showing the workflow context, operational signals and review priorities for spend trend analysis.
6. **Anomaly investigation queue** — A concept view showing the workflow context, operational signals and review priorities for anomaly investigation queue.
7. **Baseline forecast scenarios** — A concept view showing the workflow context, operational signals and review priorities for baseline forecast scenarios.
8. **Optimization opportunity register** — A concept view showing the workflow context, operational signals and review priorities for optimization opportunity register.
9. **Savings verification review** — A concept view showing the workflow context, operational signals and review priorities for savings verification review.
10. **Commitment coverage and utilization** — A concept view showing the workflow context, operational signals and review priorities for commitment coverage and utilization.
11. **Business unit unit-economics view** — A concept view showing the workflow context, operational signals and review priorities for business unit unit-economics view.
12. **FinOps audit and reporting** — A concept view showing the workflow context, operational signals and review priorities for finops audit and reporting.
