import { randomUUID } from 'node:crypto';
import { LedgerEntry, Transaction, User, Wallet } from './domain';
import { DEMO_PASSWORD_HASH } from './passwords';

export class Store {
  users: User[] = [];
  wallets: Wallet[] = [];
  transactions: Transaction[] = [];
  entries: LedgerEntry[] = [];
  constructor() { this.seed(); }
  private seed() {
    const alice={id:'usr_alice',email:'alice@demo.fincore',name:'Alice Customer',role:'customer' as const,passwordHash:DEMO_PASSWORD_HASH};
    const bob={id:'usr_bob',email:'bob@demo.fincore',name:'Bob Customer',role:'customer' as const,passwordHash:DEMO_PASSWORD_HASH};
    const ops={id:'usr_ops',email:'ops@demo.fincore',name:'Olivia Operations',role:'operations_analyst' as const,passwordHash:DEMO_PASSWORD_HASH};
    this.users=[alice,bob,ops];
    this.wallets=[{id:'wal_alice',ownerId:alice.id,currency:'USD',availableMinor:125000,ledgerMinor:125000,status:'active'},{id:'wal_bob',ownerId:bob.id,currency:'USD',availableMinor:50000,ledgerMinor:50000,status:'active'}];
  }
  async close() {}
  async userByEmail(email:string){return this.users.find(u=>u.email===email)}
  async user(id:string){return this.users.find(u=>u.id===id)}
  async createUser(email:string,name:string,passwordHash:string){if(this.users.some(u=>u.email===email))throw new Error('EMAIL_ALREADY_EXISTS');const user={id:`usr_${randomUUID()}`,email,name,role:'customer' as const,passwordHash};this.users.push(user);return user}
  async updatePassword(id:string,passwordHash:string){const user=await this.user(id);if(!user)throw new Error('USER_NOT_FOUND');user.passwordHash=passwordHash;}
  async wallet(id:string){return this.wallets.find(w=>w.id===id)}
  async walletsFor(userId:string, privileged=false){return privileged?this.wallets:this.wallets.filter(w=>w.ownerId===userId)}
  async transactionsFor(userId:string, privileged=false){const ids=this.wallets.filter(w=>w.ownerId===userId).map(w=>w.id);return privileged?this.transactions:this.transactions.filter(t=>ids.includes(t.sourceWalletId)||ids.includes(t.destinationWalletId));}
  async transfer(sourceWalletId:string,destinationWalletId:string,amountMinor:number,currency:string,key:string){
    const existing=this.transactions.find(t=>t.idempotencyKey===key); if(existing)return existing;
    const source=await this.wallet(sourceWalletId), dest=await this.wallet(destinationWalletId);
    if(!source||!dest) throw new Error('WALLET_NOT_FOUND');
    if(source.status!=='active'||dest.status!=='active') throw new Error('WALLET_INACTIVE');
    if(source.currency!==currency||dest.currency!==currency) throw new Error('CURRENCY_MISMATCH');
    if(amountMinor<=0||!Number.isSafeInteger(amountMinor)) throw new Error('INVALID_AMOUNT');
    if(source.availableMinor<amountMinor) throw new Error('INSUFFICIENT_FUNDS');
    source.availableMinor-=amountMinor; dest.availableMinor+=amountMinor; source.ledgerMinor-=amountMinor; dest.ledgerMinor+=amountMinor;
    const id=randomUUID(), tx={id,sourceWalletId,destinationWalletId,amountMinor,currency,status:'completed' as const,idempotencyKey:key,createdAt:new Date().toISOString()};
    this.transactions.push(tx); this.entries.push({transactionId:id,accountId:sourceWalletId,direction:'debit',amountMinor,currency},{transactionId:id,accountId:destinationWalletId,direction:'credit',amountMinor,currency}); return tx;
  }
}

