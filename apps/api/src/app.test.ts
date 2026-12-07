import { describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "./app.js";

describe("CloudLedger HTTP security boundary", () => {
  it("serves liveness without authentication", async () => {
    const response = await request(createApp()).get("/api/health/live");
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ status: "ok", service: "cloudledger-api" });
  });

  it.each([
    ["/api/auth/me", "identity"],
    ["/api/dashboard", "dashboard"],
    ["/api/cloud-accounts", "cloud accounts"],
    ["/api/costs/summary", "cost summary"],
    ["/api/cost-imports", "cost imports"],
    ["/api/allocation-rules", "allocation rules"],
    ["/api/allocations/apply", "allocation execution"],
    ["/api/budgets", "budgets"],
    ["/api/budgets/health", "budget health"],
    ["/api/anomalies", "anomaly register"],
    ["/api/forecasts", "forecasts"],
    ["/api/forecasts/generate", "forecast generation"],
    ["/api/optimizations", "optimization register"],
    ["/api/savings/realizations", "savings submissions"],
    ["/api/savings/summary", "savings summary"],
    ["/api/commitments", "commitments"],
    ["/api/commitments/coverage", "commitment coverage"],
    ["/api/unit-economics", "unit economics"],
    ["/api/unit-economics/summary", "unit economics summary"],
    ["/api/audit", "audit history"],
  ])("rejects unauthenticated access to %s (%s)", async (path) => {
    const response = await request(createApp()).get(path);
    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe("UNAUTHORIZED");
  });

  it("rejects malformed bearer tokens", async () => {
    const response = await request(createApp())
      .get("/api/cloud-accounts")
      .set("Authorization", "Bearer malformed-token");
    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe("UNAUTHORIZED");
  });

  it("returns a stable 404 response", async () => {
    const response = await request(createApp()).get("/unknown");
    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe("NOT_FOUND");
  });
});
