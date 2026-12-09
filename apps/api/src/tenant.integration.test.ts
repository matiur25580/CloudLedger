import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import mongoose from "mongoose";
import request from "supertest";
import { createApp } from "./app.js";

const mongoUri = process.env.MONGODB_URI;
const integration = mongoUri ? describe : describe.skip;
const password = "Integration-Test-Password-42!";

integration("CloudLedger tenant, commitment and session integration", () => {
  const app = createApp();

  beforeAll(async () => {
    await mongoose.connect(mongoUri!);
  });

  beforeEach(async () => {
    await mongoose.connection.dropDatabase();
    await Promise.all(mongoose.modelNames().map((name) => mongoose.model(name).createIndexes()));
  });

  afterAll(async () => {
    await mongoose.disconnect();
  });

  async function register(label: string) {
    const response = await request(app).post("/api/auth/register").send({
      name: `Test ${label}`,
      email: `${label.toLowerCase()}-${Date.now()}-${Math.random().toString(16).slice(2)}@example.test`,
      password,
      organizationName: `Workspace ${label}`,
    });
    expect(response.status).toBe(201);
    return response.body as {
      user: { id: string; email: string };
      organization: { id: string };
      accessToken: string;
      refreshToken: string;
    };
  }

  async function createCloudAccount(token: string, accountRef: string) {
    const response = await request(app)
      .post("/api/cloud-accounts")
      .set("Authorization", `Bearer ${token}`)
      .send({
        provider: "AWS",
        accountRef,
        name: `Account ${accountRef}`,
        environment: "production",
        ownerTeam: "Platform Engineering",
      });
    expect(response.status).toBe(201);
    return response.body as { _id: string; accountRef: string };
  }

  async function createCommitment(token: string, cloudAccountId: string, name: string) {
    const response = await request(app)
      .post("/api/commitments")
      .set("Authorization", `Bearer ${token}`)
      .send({
        cloudAccountId,
        provider: "AWS",
        commitmentType: "savings_plan",
        name,
        coveredService: "Compute",
        currency: "USD",
        commitmentAmountMinor: 100000,
        utilizedAmountMinor: 65000,
        startDate: "2026-01-01T00:00:00.000Z",
        endDate: "2027-01-01T00:00:00.000Z",
        ownerTeam: "Platform Engineering",
      });
    expect(response.status).toBe(201);
    return response.body as { _id: string; name: string };
  }

  it("isolates commitment inventory, coverage, unit economics, audit and linked account references", async () => {
    const tenantA = await register("TenantA");
    const tenantB = await register("TenantB");
    const accountA = await createCloudAccount(tenantA.accessToken, "acct-a-001");
    const accountB = await createCloudAccount(tenantB.accessToken, "acct-b-001");
    const commitmentA = await createCommitment(tenantA.accessToken, accountA._id, "Tenant A compute plan");

    const metricA = await request(app)
      .post("/api/unit-economics")
      .set("Authorization", `Bearer ${tenantA.accessToken}`)
      .send({
        metricName: "cost-per-transaction",
        unitLabel: "transaction",
        periodStart: "2026-11-01T00:00:00.000Z",
        periodEnd: "2026-12-01T00:00:00.000Z",
        currency: "USD",
        spendMinor: 25000,
        quantity: 500,
        ownerTeam: "Platform Engineering",
        source: "synthetic integration fixture",
      });
    expect(metricA.status).toBe(201);
    expect(metricA.body.costPerUnitMinor).toBe(50);

    const commitmentsForB = await request(app)
      .get("/api/commitments")
      .set("Authorization", `Bearer ${tenantB.accessToken}`);
    expect(commitmentsForB.status).toBe(200);
    expect(commitmentsForB.body.items).toHaveLength(0);

    const coverageForB = await request(app)
      .get("/api/commitments/coverage")
      .set("Authorization", `Bearer ${tenantB.accessToken}`);
    expect(coverageForB.status).toBe(200);
    expect(coverageForB.body.items).toHaveLength(0);

    const metricsForB = await request(app)
      .get("/api/unit-economics")
      .set("Authorization", `Bearer ${tenantB.accessToken}`);
    expect(metricsForB.status).toBe(200);
    expect(metricsForB.body.items).toHaveLength(0);

    const summaryForB = await request(app)
      .get("/api/unit-economics/summary")
      .set("Authorization", `Bearer ${tenantB.accessToken}`);
    expect(summaryForB.status).toBe(200);
    expect(summaryForB.body.items).toHaveLength(0);

    const foreignCommitmentUpdate = await request(app)
      .patch(`/api/commitments/${commitmentA._id}/status`)
      .set("Authorization", `Bearer ${tenantB.accessToken}`)
      .send({ status: "cancelled" });
    expect(foreignCommitmentUpdate.status).toBe(404);
    expect(foreignCommitmentUpdate.body.error.code).toBe("COMMITMENT_NOT_FOUND");

    const foreignAccountCommitment = await request(app)
      .post("/api/commitments")
      .set("Authorization", `Bearer ${tenantB.accessToken}`)
      .send({
        cloudAccountId: accountA._id,
        provider: "AWS",
        commitmentType: "reservation",
        name: "Foreign account commitment",
        coveredService: "Compute",
        currency: "USD",
        commitmentAmountMinor: 50000,
        utilizedAmountMinor: 1000,
        startDate: "2026-01-01T00:00:00.000Z",
        endDate: "2027-01-01T00:00:00.000Z",
        ownerTeam: "Platform Engineering",
      });
    expect(foreignAccountCommitment.status).toBe(400);
    expect(foreignAccountCommitment.body.error.code).toBe("INVALID_ACCOUNT");

    const foreignCostImport = await request(app)
      .post("/api/cost-imports")
      .set("Authorization", `Bearer ${tenantB.accessToken}`)
      .send({
        cloudAccountId: accountA._id,
        periodStart: "2026-11-01T00:00:00.000Z",
        periodEnd: "2026-11-30T00:00:00.000Z",
        currency: "USD",
        source: "synthetic integration fixture",
        lines: [{
          usageDate: "2026-11-10T00:00:00.000Z",
          serviceName: "Compute",
          amountMinor: 1000,
        }],
      });
    expect(foreignCostImport.status).toBe(404);
    expect(foreignCostImport.body.error.code).toBe("ACCOUNT_NOT_FOUND");

    const auditForB = await request(app)
      .get("/api/audit")
      .set("Authorization", `Bearer ${tenantB.accessToken}`);
    expect(auditForB.status).toBe(200);
    expect(auditForB.body.items.length).toBeGreaterThan(0);
    expect(auditForB.body.items.every((item: { organizationId: string }) =>
      item.organizationId === tenantB.organization.id,
    )).toBe(true);

    const accountsForB = await request(app)
      .get("/api/cloud-accounts")
      .set("Authorization", `Bearer ${tenantB.accessToken}`);
    expect(accountsForB.body.items.map((item: { _id: string }) => item._id)).toEqual([accountB._id]);
  });

  it("enforces finance-viewer read-only permissions and rechecks suspended membership", async () => {
    const account = await register("Viewer");
    const memberships = mongoose.connection.collection("ledgermemberships");
    const membershipFilter = {
      organizationId: new mongoose.Types.ObjectId(account.organization.id),
      userId: new mongoose.Types.ObjectId(account.user.id),
    };
    await memberships.updateOne(membershipFilter, { $set: { role: "finance_viewer" } });

    const login = await request(app)
      .post("/api/auth/login")
      .send({ email: account.user.email, password });
    expect(login.status).toBe(200);

    const read = await request(app)
      .get("/api/commitments")
      .set("Authorization", `Bearer ${login.body.accessToken}`);
    expect(read.status).toBe(200);

    const write = await request(app)
      .post("/api/commitments")
      .set("Authorization", `Bearer ${login.body.accessToken}`)
      .send({
        provider: "AWS",
        commitmentType: "savings_plan",
        name: "Viewer write attempt",
        coveredService: "Compute",
        currency: "USD",
        commitmentAmountMinor: 10000,
        utilizedAmountMinor: 1000,
        startDate: "2026-01-01T00:00:00.000Z",
        endDate: "2027-01-01T00:00:00.000Z",
        ownerTeam: "Platform",
      });
    expect(write.status).toBe(403);
    expect(write.body.error.code).toBe("FORBIDDEN");

    await memberships.updateOne(membershipFilter, { $set: { status: "suspended" } });
    const suspendedRead = await request(app)
      .get("/api/commitments")
      .set("Authorization", `Bearer ${login.body.accessToken}`);
    expect(suspendedRead.status).toBe(403);
    expect(suspendedRead.body.error.code).toBe("MEMBERSHIP_REQUIRED");
  });

  it("allows only one concurrent refresh rotation and rejects replay and logout-revoked tokens", async () => {
    const account = await register("Refresh");
    const attempts = await Promise.all([
      request(app).post("/api/auth/refresh").send({ refreshToken: account.refreshToken }),
      request(app).post("/api/auth/refresh").send({ refreshToken: account.refreshToken }),
    ]);
    expect(attempts.map((response) => response.status).sort()).toEqual([200, 401]);
    const rotated = attempts.find((response) => response.status === 200)!;

    const replay = await request(app).post("/api/auth/refresh").send({ refreshToken: account.refreshToken });
    expect(replay.status).toBe(401);
    expect(replay.body.error.code).toBe("INVALID_REFRESH_TOKEN");

    const logout = await request(app).post("/api/auth/logout").send({ refreshToken: rotated.body.refreshToken });
    expect(logout.status).toBe(204);

    const revoked = await request(app).post("/api/auth/refresh").send({ refreshToken: rotated.body.refreshToken });
    expect(revoked.status).toBe(401);
    expect(revoked.body.error.code).toBe("INVALID_REFRESH_TOKEN");
  });
});
