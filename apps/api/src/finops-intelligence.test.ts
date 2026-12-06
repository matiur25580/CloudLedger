import {describe,it,expect} from "vitest";
import {calculateCostPerUnitMinor,effectiveCommitmentStatus} from "./finops-intelligence.js";
describe("FinOps intelligence calculations",()=>{
 it("marks ended active commitments expired without mutating their stored state",()=>expect(effectiveCommitmentStatus("active",new Date("2026-01-01"),new Date("2026-01-02"))).toBe("expired"));
 it("preserves paused and cancelled statuses",()=>{expect(effectiveCommitmentStatus("paused",new Date("2020-01-01"),new Date("2026-01-02"))).toBe("paused");expect(effectiveCommitmentStatus("cancelled",new Date("2020-01-01"),new Date("2026-01-02"))).toBe("cancelled");});
 it("calculates unit cost in currency minor units",()=>expect(calculateCostPerUnitMinor(12500,50)).toBe(250));
 it("rejects invalid cost or quantity",()=>{expect(()=>calculateCostPerUnitMinor(-1,1)).toThrow();expect(()=>calculateCostPerUnitMinor(10,0)).toThrow();});
});
