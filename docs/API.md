# CloudLedger API reference

Base path: `/api`. All routes below are implemented by the Express API at this revision. Except health and authentication endpoints, routes require a valid bearer access token.

## Conventions and security

- Send `Authorization: Bearer <accessToken>` to protected routes.
- Tenant scope is derived from the active membership represented by the signed token. Organization IDs in client payloads are not accepted as tenant selectors.
- Roles: `owner`, `admin`, `finops_manager`, `engineer`, `finance_viewer`. Write routes identify their permitted roles.
- JSON validation errors use `400 VALIDATION_ERROR`; authentication failures use `401 UNAUTHORIZED`; insufficient roles use `403 FORBIDDEN`; domain errors use stable codes where implemented; unknown paths return `404 NOT_FOUND`.
- Money is represented as integer minor currency units with an ISO-style three-letter currency code. The API keeps currency totals separate; it does not perform foreign-exchange conversion.
- Most collection routes return `{ items: [...] }`. Some aggregate routes return domain-specific summaries.

## Health and identity

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/health/live` | Public | Process liveness |
| GET | `/health/ready` | Public | MongoDB readiness (503 when disconnected) |
| POST | `/auth/register` | Public | Create user, organization and owner membership |
| POST | `/auth/login` | Public | Authenticate and issue access/refresh tokens |
| POST | `/auth/refresh` | Public | Rotate a one-time refresh session |
| POST | `/auth/logout` | Public | Revoke supplied refresh session |
| GET | `/auth/me` | Authenticated | Current user, organization and role |
| GET | `/dashboard` | Authenticated | Active account, import, budget, anomaly, optimization and recent spend summary |

Access tokens are signed, short-lived bearer tokens. Refresh tokens are random opaque values; only SHA-256 digests are stored, and a successful refresh revokes the old session before issuing a replacement. Active membership and current role are rechecked on protected requests.

## Cloud accounts and cost data

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/cloud-accounts` | Authenticated | List tenant cloud accounts |
| POST | `/cloud-accounts` | owner, admin, finops_manager | Register cloud account metadata |
| POST | `/cost-imports` | owner, admin, finops_manager | Import bounded aggregate cost lines for an active tenant account |
| GET | `/costs/summary?start=&end=&currency=` | Authenticated | Aggregate spend by currency, service and team |

Cost import accepts up to 200 lines per request, validates each usage date against the import period, and stores amounts as integer minor units. Account references are resolved within the authenticated organization. No provider credentials or raw billing files are accepted.

## Allocation and budgets

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/allocation-rules` | Authenticated | List tag-based allocation rules |
| POST | `/allocation-rules` | owner, admin, finops_manager | Create a priority-ordered tag mapping |
| POST | `/allocations/apply` | owner, admin, finops_manager | Apply active rules to unallocated cost rows |
| GET | `/budgets` | Authenticated | List budgets |
| POST | `/budgets` | owner, admin, finops_manager | Create organization/team/account budget |
| GET | `/budgets/health` | Authenticated | Calculate actual spend and threshold status |

Budget scopes support organization, team and account. Account scope references must belong to the current tenant. Warning/critical thresholds and budget periods are validated. Actuals are computed from imported cost records, not live provider billing.

## Anomalies, forecasts and optimization

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/anomalies?status=` | Authenticated | List tenant anomaly cases |
| POST | `/anomalies` | owner, admin, finops_manager | Create variance-based anomaly case |
| PATCH | `/anomalies/:id` | owner, admin, finops_manager | Move open/investigating case to investigating, resolved or accepted |
| POST | `/forecasts/generate` | owner, admin, finops_manager | Generate baseline forecast from historical cost data |
| GET | `/forecasts` | Authenticated | List generated forecasts |
| GET | `/optimizations` | Authenticated | List optimization opportunities |
| POST | `/optimizations` | owner, admin, finops_manager | Create optimization opportunity |
| PATCH | `/optimizations/:id` | owner, admin, finops_manager | Update actionable opportunity status |

Anomaly severity is a deterministic variance band. Forecasts use the observed daily-average baseline with explicit assumptions and model version; they are not ML predictions. Optimization records are workflow recommendations only and do not execute infrastructure changes.

## Savings realization and verification

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/savings/realizations?status=` | Authenticated | List savings submissions |
| POST | `/savings/realizations` | owner, admin, finops_manager, engineer | Submit savings against an optimization |
| PATCH | `/savings/realizations/:id/review` | owner, admin, finops_manager | Verify or reject a pending submission |
| GET | `/savings/summary` | Authenticated | Verified savings totals grouped by currency |

Savings submissions must reference an optimization in the same organization and use its currency. Savings are calculated as max(0, baseline spend − realized spend). A different workspace member must review a submission. Evidence is stored as a reference string only; no files are uploaded and no independent billing verification is performed.

## Commitment governance and unit economics

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/commitments?status=` | Authenticated | List commitment records with effective status and utilization |
| POST | `/commitments` | owner, admin, finops_manager | Register reservation, savings plan or committed-use metadata |
| PATCH | `/commitments/:id/status` | owner, admin, finops_manager | Activate, pause or cancel a commitment |
| GET | `/commitments/coverage` | Authenticated | Currency-separated active coverage, utilization and expiry summary |
| GET | `/unit-economics` | Authenticated | List business-driver metrics with calculated cost per unit |
| POST | `/unit-economics` | owner, admin, finops_manager | Record spend and business-driver quantity |
| GET | `/unit-economics/summary` | Authenticated | Aggregate cost per unit by metric, unit and currency |

Expired commitments cannot be reactivated; cancelled commitments are terminal. Utilization may exceed 100% to expose over-consumption. Unit economics uses manually supplied spend and quantity; currency and unit labels remain explicit.

## Audit

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/audit?page=` | owner, admin | Paginated tenant audit events |

Audit entries cover supported application workflows. They are not a complete infrastructure, cloud-provider or external-system audit trail.

## Integration boundaries

- Cloud account records contain identifiers and ownership metadata only; no provider credentials are stored.
- Cost ingestion is a bounded API payload, not a file upload or cloud billing connector.
- Forecasts and anomaly classifications are deterministic calculations over supplied records.
- Savings evidence references are metadata only and are not fetched or independently verified.
- Commitment and unit-economic data are manually entered; no cloud provider changes, purchases or resource modifications occur.
- The web client currently stores tokens in sessionStorage. Production hardening should use Secure, HttpOnly, SameSite refresh cookies with CSRF protection.
