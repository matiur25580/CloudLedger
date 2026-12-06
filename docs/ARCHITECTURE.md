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


## Milestone 2 FinOps domain
- **CloudAccount:** tenant-owned provider/account reference and accountable team. No provider credentials are stored.
- **CostImport / CostLine:** bounded cost line imports with date, service, region, integer minor-unit amount, currency, tags and allocation fields.
- **AllocationRule:** priority-ordered tag-to-team/cost-center rules applied to unallocated cost lines.
- **Budget:** organization/team/account scoped amount and period with warning/critical utilization thresholds.
- **Anomaly:** explainable variance percent, severity band, reason and investigation lifecycle.
- **Forecast:** deterministic daily-average projection with explicit model version and assumptions.
- **Optimization:** estimated savings, owner team and proposal-to-completion workflow.
- **AuditEvent:** append-only application event history.

All domain reads and writes include the authenticated organization ID. Cloud account references used by imports, budgets, anomalies and recommendations are checked within the same tenant.

## Savings realization
SavingsRealization records link to accepted optimization recommendations and preserve period, baseline, target and reported savings in integer minor units. Evidence is referenced by secure identifier only. Submitted records require an owner/admin/FinOps manager decision; verified/rejected decisions are recorded with reviewer and timestamp. CloudLedger does not connect to provider billing systems or independently validate the evidence reference.
\n\n## Milestone 3 — Savings realization\n- Savings submissions are linked to an optimization record in the same organization and must use its currency.\n- Realized savings are calculated as max(0, baseline spend − observed spend), in integer minor units. Currency totals are never combined.\n- Submissions are excluded from verified totals until a different active workspace member reviews them. Review decisions and submission events are audited.\n- Evidence is represented only by a bounded reference string; no file upload or external evidence provider is implied.\n\n\n## Milestone 4 — Commitment governance and unit economics\n- **Commitment:** organization-scoped reservation, savings-plan or committed-use records with provider, optional tenant-owned cloud account, covered service, currency, contracted and utilized minor-unit amounts, owner and validity period. Expired active records are represented as expired; cancelled records are terminal. Utilization may exceed 100% to expose over-consumption.\n- **Coverage:** active commitment and utilization totals are aggregated by currency; currency amounts are never converted or combined. Expiry within 30 days is surfaced from recorded end dates.\n- **UnitMetric:** manually supplied business-driver quantity and cloud spend for a bounded period. Cost per unit is calculated as spend minor units divided by quantity. Summaries group by metric, unit and currency.\n- These records are operational inputs, not live billing/usage integrations, purchase orders, or automated commitment recommendations. No infrastructure or provider account is modified.\n