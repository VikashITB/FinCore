CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY,email TEXT UNIQUE NOT NULL,name TEXT NOT NULL,role TEXT NOT NULL CHECK(role IN ('customer','support_agent','operations_analyst','finance_admin','platform_admin')),password_hash TEXT NOT NULL,created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS wallets (id TEXT PRIMARY KEY,owner_id TEXT NOT NULL REFERENCES users(id),currency CHAR(3) NOT NULL,available_minor BIGINT NOT NULL CHECK(available_minor>=0),ledger_minor BIGINT NOT NULL CHECK(ledger_minor>=0),status TEXT NOT NULL DEFAULT 'active');
CREATE TABLE IF NOT EXISTS beneficiaries (id TEXT PRIMARY KEY,owner_id TEXT NOT NULL REFERENCES users(id),nickname TEXT NOT NULL,destination_wallet_id TEXT NOT NULL REFERENCES wallets(id),status TEXT NOT NULL DEFAULT 'active',UNIQUE(owner_id,destination_wallet_id));
CREATE TABLE IF NOT EXISTS ledger_transactions (id UUID PRIMARY KEY,reference_type TEXT NOT NULL,reference_id TEXT NOT NULL,posted_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS ledger_entries (id UUID PRIMARY KEY DEFAULT gen_random_uuid(),transaction_id UUID NOT NULL REFERENCES ledger_transactions(id),account_id TEXT NOT NULL,currency CHAR(3) NOT NULL,direction TEXT NOT NULL CHECK(direction IN ('debit','credit')),amount_minor BIGINT NOT NULL CHECK(amount_minor>0),created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS transfers (id UUID PRIMARY KEY,source_wallet_id TEXT NOT NULL REFERENCES wallets(id),destination_wallet_id TEXT NOT NULL REFERENCES wallets(id),amount_minor BIGINT NOT NULL CHECK(amount_minor>0),currency CHAR(3) NOT NULL,status TEXT NOT NULL,idempotency_key TEXT UNIQUE NOT NULL,created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS audit_logs (id UUID PRIMARY KEY DEFAULT gen_random_uuid(),actor_id TEXT,action TEXT NOT NULL,resource_type TEXT,resource_id TEXT,metadata JSONB NOT NULL DEFAULT '{}',created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS ledger_entries_transaction_idx ON ledger_entries(transaction_id);
CREATE OR REPLACE FUNCTION prevent_ledger_entry_mutation() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'ledger entries are immutable'; END; $$;
DROP TRIGGER IF EXISTS ledger_entries_immutable ON ledger_entries;
CREATE TRIGGER ledger_entries_immutable BEFORE UPDATE OR DELETE ON ledger_entries FOR EACH ROW EXECUTE FUNCTION prevent_ledger_entry_mutation();

