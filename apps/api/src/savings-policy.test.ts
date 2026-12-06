import {describe,it,expect} from "vitest";
import {calculateRealizedSavings} from "./savings-policy.js";
describe("verified savings calculation",()=>{
 it("calculates positive savings in integer minor units",()=>expect(calculateRealizedSavings(12500,9200)).toBe(3300));
 it("does not report negative savings when observed spend exceeds baseline",()=>expect(calculateRealizedSavings(9000,11000)).toBe(0));
 it("preserves zero-spend baselines",()=>expect(calculateRealizedSavings(0,0)).toBe(0));
 it("rejects unsafe or negative monetary values",()=>{expect(()=>calculateRealizedSavings(-1,0)).toThrow();expect(()=>calculateRealizedSavings(Number.MAX_SAFE_INTEGER+1,0)).toThrow();});
});
