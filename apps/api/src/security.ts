import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export function hashToken(token:string){return createHash('sha256').update(token).digest('hex')}
export function randomToken(bytes=32){return randomBytes(bytes).toString('base64url')}
export function verifyHmac(raw:Buffer,signature:string,secret:string){
  if(!secret||!signature)return false;
  const expected=createHmac('sha256',secret).update(raw).digest();
  let actual:Buffer;
  try{actual=Buffer.from(signature.replace(/^sha256=/,''),'hex')}catch{return false}
  return actual.length===expected.length&&timingSafeEqual(actual,expected);
}
export function rateLimit(options:{windowMs:number;max:number}){
  const buckets=new Map<string,{count:number;reset:number}>();
  return (req:any,res:any,next:()=>void)=>{const key=req.ip||req.socket?.remoteAddress||'unknown';const now=Date.now();let bucket=buckets.get(key);if(!bucket||bucket.reset<=now){bucket={count:0,reset:now+options.windowMs};buckets.set(key,bucket)}bucket.count++;if(bucket.count>options.max){res.setHeader('Retry-After',Math.ceil((bucket.reset-now)/1000));return res.status(429).json({error:{code:'RATE_LIMITED',message:'Too many requests'}})}next()};
}
