export function savingsAttainment(targetMinor:number,realizedMinor:number){if(targetMinor<=0)return {attainmentPercent:null as number|null,varianceMinor:realizedMinor-targetMinor};return {attainmentPercent:Math.round(realizedMinor/targetMinor*100),varianceMinor:realizedMinor-targetMinor};}
export function canReviewRealization(status:string){return status==="submitted";}
