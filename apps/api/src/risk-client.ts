export type RiskTransaction = {customer_id:string; amount_minor:number; currency:string; timestamp:string};
export type RiskAlert = {customer_id?:string; type:string; score?:number; severity?:string; message?:string; status?:string};
export type RiskAnalysis = {alerts:RiskAlert[]; disclaimer:string};
export interface RiskServiceClient { analyze(transactions:RiskTransaction[]):Promise<RiskAnalysis> }
type FetchLike=(input:RequestInfo|URL,init?:RequestInit)=>Promise<Response>;

export class RiskServiceError extends Error { constructor(public readonly code:'RISK_CONFIG_MISSING'|'RISK_TIMEOUT'|'RISK_UNAVAILABLE'|'RISK_BAD_RESPONSE',message:string){super(message);this.name='RiskServiceError'} }

export function createRiskClient(env:NodeJS.ProcessEnv=process.env, fetchImpl:FetchLike=fetch):RiskServiceClient {
  const baseUrl=env.PYTHON_SERVICE_URL?.trim(); const secret=env.INTERNAL_SERVICE_SECRET?.trim(); const timeoutMs=Number(env.RISK_REQUEST_TIMEOUT_MS||3000);
  return {async analyze(transactions){
    if(!baseUrl||!secret) throw new RiskServiceError('RISK_CONFIG_MISSING','Risk service configuration is incomplete');
    const controller=new AbortController(); const timer=setTimeout(()=>controller.abort(),Number.isFinite(timeoutMs)&&timeoutMs>0?timeoutMs:3000);
    try {let response:Response; try {response=await fetchImpl(`${baseUrl.replace(/\/$/,'')}/v1/risk/analyze`,{method:'POST',headers:{'Content-Type':'application/json','X-Internal-Secret':secret},body:JSON.stringify({transactions}),signal:controller.signal});} catch(e){if((e as Error).name==='AbortError')throw new RiskServiceError('RISK_TIMEOUT','Risk service request timed out');throw new RiskServiceError('RISK_UNAVAILABLE','Risk service is unavailable');}
      if(!response.ok) throw new RiskServiceError('RISK_UNAVAILABLE','Risk service returned an unavailable response');
      let body:unknown; try {body=await response.json()} catch {throw new RiskServiceError('RISK_BAD_RESPONSE','Risk service returned invalid JSON')}
      if(!isRiskAnalysis(body)) throw new RiskServiceError('RISK_BAD_RESPONSE','Risk service returned an invalid response');
      return body;
    } finally {clearTimeout(timer)}
  }};
}
function isRiskAnalysis(value:unknown):value is RiskAnalysis {if(!value||typeof value!=='object')return false;const body=value as {alerts?:unknown;disclaimer?:unknown};return Array.isArray(body.alerts)&&typeof body.disclaimer==='string'&&body.alerts.every(alert=>Boolean(alert)&&typeof alert==='object'&&typeof (alert as {type?:unknown}).type==='string')}
