export function calculateRealizedSavings(baselineSpendMinor:number,observedSpendMinor:number):number {
 if(!Number.isSafeInteger(baselineSpendMinor)||baselineSpendMinor<0||!Number.isSafeInteger(observedSpendMinor)||observedSpendMinor<0)throw new Error("Spend values must be non-negative safe integers");
 return Math.max(0,baselineSpendMinor-observedSpendMinor);
}
