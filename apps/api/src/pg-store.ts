import { Pool, PoolClient } from 'pg';
import { randomUUID } from 'node:crypto';
import { LedgerEntry, Transaction, User, Wallet } from './domain';

export class PgStore {
  constructor(public readonly pool: Pool = new Pool({ connectionString: process.env.DATABASE_URL })) {}
  async userByEmail(email:string):Promise<User|undefined>{const r=await this.pool.query('SELECT id,email,name,role,password_hash FROM users WHERE email=$1',[email]);return r.rows[0]&&mapUser(r.rows[0]);}
  async user(id:string):Promise<User|undefined>{const r=await this.pool.query('SELECT id,email,name,role,password_hash FROM users WHERE id=$1',[id]);return r.rows[0]&&mapUser(r.rows[0]);}
  async createUser(email:string,name:string,passwordHash:string):Promise<User>{const r=await this.pool.query("INSERT INTO users(id,email,name,role,password_hash) VALUES($1,$2,$3,'customer',$4) RETURNING id,email,name,role,password_hash",[randomUUID(),email,name,passwordHash]);return mapUser(r.rows[0]);}
  async updatePassword(id:string,passwordHash:string):Promise<void>{const r=await this.pool.query('UPDATE users SET password_hash=$1 WHERE id=$2',[passwordHash,id]);if(!r.rowCount)throw new Error('USER_NOT_FOUND');}
  async walletsFor(userId:string, privileged=false):Promise<Wallet[]>{const r=privileged?await this.pool.query('SELECT * FROM wallets ORDER BY id'):await this.pool.query('SELECT * FROM wallets WHERE owner_id=$1 ORDER BY id',[userId]);return r.rows.map(mapWallet);}
  async wallet(id:string):Promise<Wallet|undefined>{const r=await this.pool.query('SELECT * FROM wallets WHERE id=$1',[id]);return r.rows[0]&&mapWallet(r.rows[0]);}
  async transactionsFor(userId:string, privileged=false):Promise<Transaction[]>{const sql=privileged?'SELECT * FROM transfers ORDER BY created_at DESC':'SELECT t.* FROM transfers t JOIN wallets w ON (w.id=t.source_wallet_id OR w.id=t.destination_wallet_id) WHERE w.owner_id=$1 ORDER BY t.created_at DESC';const params:any[]=privileged?[]:[userId];const r=await this.pool.query(sql,params);return r.rows.map(mapTransaction);}
  async transfer(sourceId:string,destinationId:string,amountMinor:number,currency:string,key:string):Promise<Transaction>{
    const client=await this.pool.connect();
    try { await client.query('BEGIN');
      const existing=await client.query('SELECT * FROM transfers WHERE idempotency_key=$1',[key]); if(existing.rows[0]){await client.query('COMMIT');return mapTransaction(existing.rows[0]);}
      const locked=await client.query('SELECT * FROM wallets WHERE id=ANY($1::text[]) ORDER BY id FOR UPDATE',[[sourceId,destinationId]]);
      const source=locked.rows.find((w:any)=>w.id===sourceId), dest=locked.rows.find((w:any)=>w.id===destinationId);
      if(!source||!dest) throw new Error('WALLET_NOT_FOUND');
      if(source.status!=='active'||dest.status!=='active') throw new Error('WALLET_INACTIVE');
      if(source.currency.trim()!==currency||dest.currency.trim()!==currency) throw new Error('CURRENCY_MISMATCH');
      if(amountMinor<=0||!Number.isSafeInteger(amountMinor)) throw new Error('INVALID_AMOUNT');
      if(Number(source.available_minor)<amountMinor) throw new Error('INSUFFICIENT_FUNDS');
      const id=randomUUID();
      const inserted=await client.query(`INSERT INTO transfers(id,source_wallet_id,destination_wallet_id,amount_minor,currency,status,idempotency_key) VALUES($1,$2,$3,$4,$5,'completed',$6) ON CONFLICT (idempotency_key) DO NOTHING RETURNING *`,[id,sourceId,destinationId,amountMinor,currency,key]);
      if(!inserted.rows[0]){const again=await client.query('SELECT * FROM transfers WHERE idempotency_key=$1',[key]);await client.query('COMMIT');return mapTransaction(again.rows[0]);}
      await client.query('INSERT INTO ledger_transactions(id,reference_type,reference_id) VALUES($1,$2,$3)',[id,'transfer',id]);
      await client.query(`INSERT INTO ledger_entries(transaction_id,account_id,currency,direction,amount_minor) VALUES($1,$2,$3,'debit',$4),($1,$5,$3,'credit',$4)`,[id,sourceId,currency,amountMinor,destinationId]);
      await client.query('UPDATE wallets SET available_minor=available_minor-$1,ledger_minor=ledger_minor-$1 WHERE id=$2',[amountMinor,sourceId]);
      await client.query('UPDATE wallets SET available_minor=available_minor+$1,ledger_minor=ledger_minor+$1 WHERE id=$2',[amountMinor,destinationId]);
      await client.query('INSERT INTO audit_logs(actor_id,action,resource_type,resource_id,metadata) VALUES(NULL,$1,$2,$3,$4)', ['transfer.posted','transfer',id,JSON.stringify({idempotencyKey:key})]);
      await client.query('COMMIT'); return mapTransaction(inserted.rows[0]);
    } catch(e){await client.query('ROLLBACK');throw e} finally {client.release();}
  }
  async close(){await this.pool.end();}
}
function mapUser(r:any):User{return {id:r.id,email:r.email,name:r.name,role:r.role,passwordHash:r.password_hash};}
function mapWallet(r:any):Wallet{return {id:r.id,ownerId:r.owner_id,currency:r.currency.trim(),availableMinor:Number(r.available_minor),ledgerMinor:Number(r.ledger_minor),status:r.status};}
function mapTransaction(r:any):Transaction{return {id:r.id,sourceWalletId:r.source_wallet_id,destinationWalletId:r.destination_wallet_id,amountMinor:Number(r.amount_minor),currency:r.currency.trim(),status:r.status,idempotencyKey:r.idempotency_key,createdAt:new Date(r.created_at).toISOString()};}

