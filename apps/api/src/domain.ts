export type Role = 'customer'|'support_agent'|'operations_analyst'|'finance_admin'|'platform_admin';
export type TransactionStatus = 'pending'|'processing'|'completed'|'failed'|'reversed';
export interface User { id:string; email:string; name:string; role:Role; passwordHash:string; }
export interface Wallet { id:string; ownerId:string; currency:string; availableMinor:number; ledgerMinor:number; status:'active'|'suspended'; }
export interface Transaction { id:string; sourceWalletId:string; destinationWalletId:string; amountMinor:number; currency:string; status:TransactionStatus; idempotencyKey:string; createdAt:string; }
export interface LedgerEntry { transactionId:string; accountId:string; direction:'debit'|'credit'; amountMinor:number; currency:string; }
export type PaymentIntentStatus='created'|'processing'|'succeeded'|'failed'|'canceled';
export interface Beneficiary {id:string;ownerId:string;nickname:string;destinationWalletId:string;status:'active'|'inactive';}
export interface PaymentIntent {id:string;customerId:string;walletId:string;amountMinor:number;currency:string;status:PaymentIntentStatus;provider:string;providerReference?:string;idempotencyKey:string;failureCode?:string;createdAt:string;updatedAt:string;}
export interface Refund {id:string;paymentIntentId:string;amountMinor:number;currency:string;status:'pending'|'processing'|'succeeded'|'failed';idempotencyKey:string;providerReference?:string;createdAt:string;updatedAt:string;}
export type DisputeStatus='open'|'under_review'|'resolved'|'rejected'|'withdrawn';
export interface Dispute {id:string;transactionId:string;customerId:string;amountMinor:number;reason:string;status:DisputeStatus;investigationNotes?:string;resolutionReason?:string;outcome?:'customer'|'other_party';createdAt:string;updatedAt:string;}

