-- Seed reruns are intentionally limited to synthetic demo users.
-- Only password_hash is reset; email, name, role, and created_at remain untouched.
INSERT INTO users(id,email,name,role,password_hash) VALUES
 ('usr_alice','alice@demo.fincore','Alice Customer','customer','$2a$12$6.dTKHnra1ZsUmmqpiTMWeudFgRC3cfLab0H0.PmHdBSToibnQx/G'),
 ('usr_bob','bob@demo.fincore','Bob Customer','customer','$2a$12$6.dTKHnra1ZsUmmqpiTMWeudFgRC3cfLab0H0.PmHdBSToibnQx/G'),
 ('usr_ops','ops@demo.fincore','Olivia Operations','operations_analyst','$2a$12$6.dTKHnra1ZsUmmqpiTMWeudFgRC3cfLab0H0.PmHdBSToibnQx/G')
ON CONFLICT (id) DO UPDATE
SET password_hash=EXCLUDED.password_hash
WHERE users.id IN ('usr_alice','usr_bob','usr_ops');

-- Existing wallet balances and statuses are never overwritten by seed reruns.
INSERT INTO wallets(id,owner_id,currency,available_minor,ledger_minor,status) VALUES
 ('wal_alice','usr_alice','USD',125000,125000,'active'),
 ('wal_bob','usr_bob','USD',50000,50000,'active')
ON CONFLICT (id) DO NOTHING;

-- Existing beneficiary configuration is preserved on rerun.
INSERT INTO beneficiaries(id,owner_id,nickname,destination_wallet_id,status) VALUES
 ('ben_bob','usr_alice','Bob Demo Wallet','wal_bob','active')
ON CONFLICT (id) DO NOTHING;

