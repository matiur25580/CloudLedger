# Milestone 3 — Savings Realization & Verification

- `GET /api/realizations?status=submitted&ownerTeam=:team` — tenant-scoped realization register and target/reported/verified totals.
- `POST /api/optimizations/:id/realizations` — submit savings against an accepted/in-progress/completed optimization. Requires title, baseline and realized savings (minor units), period, verification method and secure evidence reference.
- `PATCH /api/realizations/:id/decision` — owner/admin/finops_manager verifies or rejects a submitted record with a decision note.
- A realization's target is copied from the optimization estimate; currency and owner team are inherited from the optimization. Periods are unique per optimization.
- Verified attainment is verified savings divided by target savings. Evidence references are stored as metadata only; no files are uploaded or copied.
- Review decisions are tenant-scoped and audit logged. This is not independent billing-provider verification.
