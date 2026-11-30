import jwt from 'jsonwebtoken'; import { Request,Response,NextFunction } from 'express'; import { Role,User } from './domain';
const secret=process.env.JWT_ACCESS_SECRET||'dev-only-secret';
export function token(user:{id:string;role:Role}){return jwt.sign({sub:user.id,role:user.role},secret,{expiresIn:'15m'});}
export function publicUser(user:User|undefined){return user&&{id:user.id,email:user.email,name:user.name,role:user.role};}
export function requireAuth(req:Request,res:Response,next:NextFunction){try{const h=req.headers.authorization||'';const p=jwt.verify(h.replace('Bearer ','').trim(),secret) as {sub:string;role:Role};(req as any).user=p;next()}catch{return res.status(401).json({error:{code:'UNAUTHENTICATED',message:'Valid access token required'}})}}
export function requireRole(...roles:Role[]){return (req:Request,res:Response,next:NextFunction)=>roles.includes((req as any).user?.role)?next():res.status(403).json({error:{code:'FORBIDDEN',message:'Insufficient permission'}})}

