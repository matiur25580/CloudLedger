# Security test matrix

This document separates automated checks currently present from deeper security properties that still need integration coverage. A missing-token smoke test proves the authentication middleware rejects anonymous traffic; it does not prove tenant isolation or full role correctness.

## Existing automated evidence

| Area | Current evidence | What it demonstrates |
|---|---|---|
| HTTP liveness | Supertest checks `GET /api/health/live` | Expected process liveness response |
| Authentication boundary | Missing bearer token tested across protected route groups | Anonymous requests are rejected with 401 |
| Token parsing | Malformed bearer token regression | Invalid token cannot pass authentication |
| Error contract | Unknown route test | Stable 404 envelope |
| Domain calculations | Dedicated FinOps, savings policy and commitment logic tests | Deterministic calculation and lifecycle helper behavior |
| Tenant/session integration | MongoDB-backed two-tenant suite covers commitment and unit-economics isolation, foreign account references, finance-viewer write denial, suspended membership, concurrent refresh rotation, replay and logout revocation | Broader coverage for all cost, budget, anomaly, forecast, optimization and savings routes |
| CI quality gates | Typecheck, tests, production dependency audit and build | Static, test, dependency and compilation checks pass for the reviewed commit |

## Protected route smoke-test coverage

The HTTP test suite exercises the missing-token boundary for:
- Identity and dashboard: `/api/auth/me`, `/api/dashboard`
- Cloud accounts and cost: `/api/cloud-accounts`, `/api/costs/summary`, `/api/cost-imports`
- Allocation and budgets: `/api/allocation-rules`, `/api/allocations/apply`, `/api/budgets`, `/api/budgets/health`
- FinOps workflows: `/api/anomalies`, `/api/forecasts`, `/api/forecasts/generate`, `/api/optimizations`
- Savings: `/api/savings/realizations`, `/api/savings/summary`
- Commitments and unit economics: `/api/commitments`, `/api/commitments/coverage`, `/api/unit-economics`, `/api/unit-economics/summary`
- Audit: `/api/audit`

These checks intentionally stop at the auth middleware. They do not create database-backed authenticated test fixtures.

## Prioritized gaps

### P0 — before sensitive production use
- Add database-backed cross-tenant tests for cloud accounts, cost imports/lines, allocation rules, budgets, anomalies, forecasts, optimizations, savings records, commitments, unit metrics and audit events.
- Add a complete role/permission matrix for every route, including finance_viewer read-only behavior and engineer submission permissions.
- Test nested-resource ID substitution with another tenant's account, optimization, savings record and commitment IDs.
- Test refresh-token rotation under concurrent reuse, expiry, revocation, membership suspension and role changes.
- Test cost-import atomicity and duplicate/replayed imports; ensure partial insert failures leave no accepted import with incomplete rows.
- Test reviewer separation, terminal savings decisions, and audit-event integrity under concurrent decisions.

### P1 — workflow and operational assurance
- Add authenticated end-to-end tests for registration/login/refresh/logout and every core create/review lifecycle.
- Test request validation boundaries: date ranges, 200-line import cap, integer minor-unit limits, currency formats, malformed IDs and bounded list responses.
- Verify cost allocation rules cannot write outside the tenant and precedence behavior is deterministic.
- Test budget scope calculations, zero-spend periods, threshold boundaries and currency separation.
- Test anomaly variance bands and forecast behavior for sparse/zero-cost periods.
- Test readiness when MongoDB is unavailable, shutdown behavior, login/refresh abuse controls, rate limiting and query timeouts.
- Ensure logs and audit metadata never include passwords, access tokens, refresh tokens or secrets.

### P2 — resilience and governance
- Add property-based tests for commitment utilization, expiry windows and cost-per-unit calculations.
- Add audit retention/export controls and documented tamper-resistance requirements.
- Exercise backup/restore and disaster-recovery procedures.
- Add SSO/MFA and secure-cookie/CSRF tests when those capabilities are implemented.

## Interpretation

The MongoDB integration suite also exercises real authenticated tenant and session behavior for commitments and unit economics; other product areas still need the P0 coverage listed above.

The current suite is a baseline, not a security certification. Do not claim penetration testing, complete tenant-isolation verification, SOC 2 compliance, provider-integrated billing accuracy or production hardening based only on these checks. Close P0 items with authenticated, database-backed integration tests before making such claims.
