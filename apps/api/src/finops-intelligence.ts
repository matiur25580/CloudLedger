export function effectiveCommitmentStatus(status:"active"|"paused"|"cancelled",endDate:Date,now=new Date()):"active"|"paused"|"cancelled"|"expired" {
 return status==="active"&&endDate.getTime()<=now.getTime()?"expired":status;
}
export function calculateCostPerUnitMinor(spendMinor:number,quantity:number):number {
 if(!Number.isSafeInteger(spendMinor)||spendMinor<0||!Number.isFinite(quantity)||quantity<=0)throw new Error("Spend must be a non-negative safe integer and quantity must be positive");
 return spendMinor/quantity;
}
