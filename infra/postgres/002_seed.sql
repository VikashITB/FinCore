INSERT INTO users(id,email,name,role,password_hash) VALUES
 ('usr_alice','alice@demo.fincore','Alice Customer','customer','demo'),
 ('usr_bob','bob@demo.fincore','Bob Customer','customer','demo'),
 ('usr_ops','ops@demo.fincore','Olivia Operations','operations_analyst','demo')
ON CONFLICT (id) DO NOTHING;
INSERT INTO wallets(id,owner_id,currency,available_minor,ledger_minor,status) VALUES
 ('wal_alice','usr_alice','USD',125000,125000,'active'),
 ('wal_bob','usr_bob','USD',50000,50000,'active')
ON CONFLICT (id) DO NOTHING;
INSERT INTO beneficiaries(id,owner_id,nickname,destination_wallet_id,status) VALUES
 ('ben_bob','usr_alice','Bob Demo Wallet','wal_bob','active')
ON CONFLICT (id) DO NOTHING;

