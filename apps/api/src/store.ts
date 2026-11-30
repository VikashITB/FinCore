import { randomUUID } from 'node:crypto';
import { LedgerEntry, Transaction, User, Wallet, Beneficiary, PaymentIntent, Refund, Dispute } from './domain';
import { DEMO_PASSWORD_HASH } from './passwords';

export class Store {
  users: User[] = [];
  wallets: Wallet[] = [];
  transactions: Transaction[] = [];
  entries: LedgerEntry[] = [];
  beneficiaries: Beneficiary[]=[];
  paymentIntents: PaymentIntent[]=[];
  refunds: Refund[]=[];
  reversals:any[]=[];
  disputes: Dispute[]=[];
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
  async beneficiariesFor(ownerId:string){return this.beneficiaries.filter(b=>b.ownerId===ownerId&&b.status==='active')}
  async beneficiary(id:string){return this.beneficiaries.find(b=>b.id===id)}
  async createBeneficiary(ownerId:string,nickname:string,destinationWalletId:string){const wallet=await this.wallet(destinationWalletId);if(!wallet||wallet.status!=='active'||wallet.ownerId===ownerId)throw new Error(wallet?.ownerId===ownerId?'SELF_BENEFICIARY':'INVALID_DESTINATION');if(this.beneficiaries.some(b=>b.ownerId===ownerId&&b.destinationWalletId===destinationWalletId&&b.status==='active'))throw new Error('DUPLICATE_BENEFICIARY');const b={id:`ben_${randomUUID()}`,ownerId,nickname,destinationWalletId,status:'active' as const};this.beneficiaries.push(b);return b}
  async updateBeneficiary(id:string,ownerId:string,nickname:string){const b=this.beneficiaries.find(x=>x.id===id&&x.ownerId===ownerId&&x.status==='active');if(!b)throw new Error('BENEFICIARY_NOT_FOUND');b.nickname=nickname;return b}
  async deactivateBeneficiary(id:string,ownerId:string){const b=this.beneficiaries.find(x=>x.id===id&&x.ownerId===ownerId&&x.status==='active');if(!b)throw new Error('BENEFICIARY_NOT_FOUND');b.status='inactive';return b}
  async paymentIntentsFor(customerId:string){return this.paymentIntents.filter(i=>i.customerId===customerId)}
  async paymentIntent(id:string){return this.paymentIntents.find(i=>i.id===id)}
  async createPaymentIntent(customerId:string,walletId:string,amountMinor:number,currency:string,key:string){const w=await this.wallet(walletId);if(!w||w.ownerId!==customerId)throw new Error('FORBIDDEN');const existing=this.paymentIntents.find(i=>i.idempotencyKey===key);if(existing){if(existing.customerId!==customerId||existing.walletId!==walletId||existing.amountMinor!==amountMinor||existing.currency!==currency)throw new Error('IDEMPOTENCY_CONFLICT');return existing}const i={id:`pay_${randomUUID()}`,customerId,walletId,amountMinor,currency,status:'created' as const,provider:'simulated',idempotencyKey:key,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};this.paymentIntents.push(i);return i}
  async transitionPaymentIntent(id:string,customerId:string,next:string,providerReference?:string,failureCode?:string){const i=this.paymentIntents.find(x=>x.id===id&&x.customerId===customerId);if(!i)throw new Error('NOT_FOUND');const allowed:any={created:['processing','canceled'],processing:['succeeded','failed'],succeeded:[],failed:[],canceled:[]};if(!allowed[i.status].includes(next))throw new Error('INVALID_STATE');i.status=next as any;i.providerReference=providerReference;i.failureCode=failureCode;i.updatedAt=new Date().toISOString();if(next==='succeeded'){const w=await this.wallet(i.walletId);if(w){w.availableMinor+=i.amountMinor;w.ledgerMinor+=i.amountMinor}}return i}
  async refundsFor(customerId:string,privileged=false){return this.refunds}
  async refund(id:string,customerId:string,privileged=false){return this.refunds.find(r=>r.id===id)}
  async executeRefund(intentId:string,amountMinor:number,key:string,actorId:string){const i=this.paymentIntents.find(x=>x.id===intentId&&x.status==='succeeded');if(!i)throw new Error('PAYMENT_NOT_SETTLED');const existing=this.refunds.find(r=>r.idempotencyKey===key);if(existing)return existing;const total=this.refunds.filter(r=>r.paymentIntentId===intentId&&r.status==='succeeded').reduce((n,r)=>n+r.amountMinor,0);if(total+amountMinor>i.amountMinor)throw new Error('REFUND_LIMIT');const r={id:`ref_${randomUUID()}`,paymentIntentId:intentId,amountMinor,currency:i.currency,status:'succeeded' as const,idempotencyKey:key,providerReference:`sim-refund-${randomUUID()}`,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};this.refunds.push(r);return r}
  async reverseTransfer(transferId:string,key:string,actorId:string){const existing=this.reversals.find(r=>r.idempotencyKey===key);if(existing)return existing;const t=this.transactions.find(x=>x.id===transferId&&x.status==='completed');if(!t)throw new Error('INELIGIBLE_TRANSFER');const r={id:`rev_${randomUUID()}`,transferId,amountMinor:t.amountMinor,currency:t.currency,status:'succeeded',idempotencyKey:key,createdAt:new Date().toISOString()};this.reversals.push(r);return r}
  async reversalsFor(){return this.reversals}
  async reversal(id:string){return this.reversals.find(r=>r.id===id)}
  async disputesFor(customerId:string,privileged=false){return privileged?this.disputes:this.disputes.filter(d=>d.customerId===customerId)}
  async dispute(id:string,customerId:string,privileged=false){return privileged?this.disputes.find(d=>d.id===id):this.disputes.find(d=>d.id===id&&d.customerId===customerId)}
  async createDispute(customerId:string,transactionId:string,amountMinor:number,reason:string){const tx=this.transactions.find(t=>t.id===transactionId);if(!tx||![tx.sourceWalletId,tx.destinationWalletId].some(id=>this.wallets.find(w=>w.id===id)?.ownerId===customerId))throw new Error('INELIGIBLE_TRANSACTION');if(this.disputes.some(d=>d.customerId===customerId&&d.transactionId===transactionId&&d.status==='open'))throw new Error('DUPLICATE_DISPUTE');const d={id:`dis_${randomUUID()}`,transactionId,customerId,amountMinor,reason,status:'open' as const,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};this.disputes.push(d);return d}
  async updateDispute(id:string,actorId:string,next:string,notes?:string,resolutionReason?:string,outcome?:string){const d=this.disputes.find(x=>x.id===id);if(!d)throw new Error('NOT_FOUND');const allowed:any={open:['under_review','withdrawn'],under_review:['resolved','rejected','withdrawn'],resolved:[],rejected:[],withdrawn:[]};if(!allowed[d.status].includes(next))throw new Error('INVALID_STATE');if(['resolved','rejected'].includes(next)&&(!resolutionReason||!outcome))throw new Error('RESOLUTION_REQUIRED');Object.assign(d,{status:next,investigationNotes:notes,resolutionReason,outcome,updatedAt:new Date().toISOString()});return d}
  async statement(walletId:string,from?:string,to?:string,limit=50,offset=0){return this.transactions.filter(t=>t.sourceWalletId===walletId||t.destinationWalletId===walletId).slice(offset,offset+limit)}
}

