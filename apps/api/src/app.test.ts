import {describe,it,expect} from "vitest";
import request from "supertest";
import {createApp} from "./app.js";
describe("CloudLedger foundation",()=>{it("serves liveness",async()=>{const r=await request(createApp()).get("/api/health/live");expect(r.status).toBe(200);expect(r.body).toMatchObject({status:"ok",service:"cloudledger-api"});});it("requires authentication for cloud account inventory",async()=>{const r=await request(createApp()).get("/api/cloud-accounts");expect(r.status).toBe(401);expect(r.body.error.code).toBe("UNAUTHORIZED");});it("returns stable 404 response",async()=>{const r=await request(createApp()).get("/unknown");expect(r.status).toBe(404);expect(r.body.error.code).toBe("NOT_FOUND");});});
