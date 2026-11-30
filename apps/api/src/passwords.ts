import bcrypt from 'bcryptjs';

export const PASSWORD_ROUNDS = 12;
export const DEMO_PASSWORD_HASH = '$2a$12$6.dTKHnra1ZsUmmqpiTMWeudFgRC3cfLab0H0.PmHdBSToibnQx/G';
export async function hashPassword(password:string):Promise<string>{return bcrypt.hash(password,PASSWORD_ROUNDS);}
export async function verifyPassword(password:string,passwordHash:string):Promise<boolean>{return bcrypt.compare(password,passwordHash);}
export function isPasswordHash(value:string):boolean{return /^\$2[aby]\$\d{2}\$/.test(value);}
