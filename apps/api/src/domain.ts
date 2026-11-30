export type Role = 'customer'|'support_agent'|'operations_analyst'|'finance_admin'|'platform_admin';
export type TransactionStatus = 'pending'|'processing'|'completed'|'failed'|'reversed';
export interface User { id:string; email:string; name:string; role:Role; passwordHash:string; }
export interface Wallet { id:string; ownerId:string; currency:string; availableMinor:number; ledgerMinor:number; status:'active'|'suspended'; }
export interface Transaction { id:string; sourceWalletId:string; destinationWalletId:string; amountMinor:number; currency:string; status:TransactionStatus; idempotencyKey:string; createdAt:string; }
export interface LedgerEntry { transactionId:string; accountId:string; direction:'debit'|'credit'; amountMinor:number; currency:string; }

