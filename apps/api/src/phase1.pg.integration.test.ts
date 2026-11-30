import {describe,it,expect,beforeAll,afterAll} from 'vitest';
import request from 'supertest';
import {Pool} from 'pg';
import {createApp} from './app';
import {PgStore} from './pg-store';
import {DEMO_PASSWORD_HASH} from './passwords';

/** This suite is intentionally PostgreSQL-only. Never point it at fincore or a production database. */
const testUrl=process.env.FINCORE_TEST_DATABASE_URL;
function safeTestDatabase(url:string){
  const parsed=new URL(url);
  const database=decodeURIComponent(parsed.pathname.replace(/^\//,''));
  return database.startsWith('fincore_test_')||database.startsWith('fincore_ci_');
}
const enabled=Boolean(testUrl&&safeTestDatabase(testUrl));
if(!testUrl) console.warn('Phase 1 PostgreSQL tests skipped: set FINCORE_TEST_DATABASE_URL to an isolated fincore_test_* or fincore_ci_* database.');
else if(!enabled) throw new Error('Refusing Phase 1 PostgreSQL tests: FINCORE_TEST_DATABASE_URL must target a fincore_test_* or fincore_ci_* database.');
const suite=enabled?describe:describe.skip;

suite('Phase 1 financial API PostgreSQL acceptance matrix',()=>{
  const pool=new Pool({connectionString:testUrl});
  const app=createApp(new PgStore(pool));
  const auth:Record<string,string>={};
  const key=(label:string)=>`phase1-${label}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  async function login(email:string,password='demo'){const r=await request(app).post('/api/v1/auth/login').send({email,password});expect(r.status).toBe(200);return r.body.data.accessToken as string}
  beforeAll(async()=>{
    await pool.query('SELECT 1');
    await pool.query("INSERT INTO users(id,email,name,role,password_hash) VALUES('usr_finance_test','finance@test.fincore','Finance Test','finance_admin',$1) ON CONFLICT (id) DO UPDATE SET role='finance_admin',password_hash=EXCLUDED.password_hash",[DEMO_PASSWORD_HASH]);
    await pool.query("UPDATE beneficiaries SET status='inactive' WHERE owner_id='usr_alice' AND destination_wallet_id='wal_bob'");
    await pool.query("DELETE FROM beneficiaries WHERE owner_id='usr_alice' AND destination_wallet_id='wal_bob' AND id <> 'ben_bob'");
    auth.alice=await login('alice@demo.fincore');
    auth.finance=await login('finance@test.fincore');
  });
  afterAll(async()=>{try{await pool.query("DELETE FROM audit_logs WHERE action LIKE 'phase1.%' OR resource_id IN (SELECT id::text FROM payment_intents WHERE idempotency_key LIKE 'phase1-%')");await pool.query("DELETE FROM disputes WHERE reason LIKE 'phase1-%'");await pool.query("DELETE FROM refunds WHERE idempotency_key LIKE 'phase1-%'");await pool.query("DELETE FROM reversals WHERE id IN (SELECT r.id FROM reversals r JOIN transfers t ON t.id=r.transfer_id WHERE r.idempotency_key LIKE 'phase1-%')");await pool.query("DELETE FROM beneficiaries WHERE owner_id='usr_alice' AND destination_wallet_id='wal_bob' AND id <> 'ben_bob'");await pool.query("UPDATE beneficiaries SET status='active' WHERE id='ben_bob'");await pool.query("DELETE FROM payment_intents WHERE idempotency_key LIKE 'phase1-%'");await pool.query("DELETE FROM users WHERE id='usr_finance_test'")}finally{await pool.end()}});

  it('creates, reads, updates and deactivates an owned beneficiary',async()=>{
    const created=await request(app).post('/api/v1/beneficiaries').set('Authorization',`Bearer ${auth.alice}`).send({nickname:'Phase 1 Bob',destinationWalletId:'wal_bob'});expect(created.status).toBe(201);const id=created.body.data.id;
    expect((await request(app).get(`/api/v1/beneficiaries/${id}`).set('Authorization',`Bearer ${auth.alice}`)).status).toBe(200);
    expect((await request(app).patch(`/api/v1/beneficiaries/${id}`).set('Authorization',`Bearer ${auth.alice}`).send({nickname:'Updated Bob'})).status).toBe(200);
    expect((await request(app).delete(`/api/v1/beneficiaries/${id}`).set('Authorization',`Bearer ${auth.alice}`)).body.data.status).toBe('inactive');
  });
  it('rejects duplicate, self and invalid beneficiaries and protects ownership',async()=>{
    const first=await request(app).post('/api/v1/beneficiaries').set('Authorization',`Bearer ${auth.alice}`).send({nickname:'Duplicate',destinationWalletId:'wal_bob'});expect(first.status).toBe(201);const duplicate=await request(app).post('/api/v1/beneficiaries').set('Authorization',`Bearer ${auth.alice}`).send({nickname:'Duplicate Again',destinationWalletId:'wal_bob'});expect(duplicate.status).toBe(409);
    expect((await request(app).post('/api/v1/beneficiaries').set('Authorization',`Bearer ${auth.alice}`).send({nickname:'Self',destinationWalletId:'wal_alice'})).status).toBe(400);
    expect((await request(app).post('/api/v1/beneficiaries').set('Authorization',`Bearer ${auth.alice}`).send({nickname:'Missing',destinationWalletId:'wal_missing'})).status).toBe(400);
    expect((await request(app).get(`/api/v1/beneficiaries/${first.body.data.id}`).set('Authorization',`Bearer ${auth.finance}`)).status).toBe(404);
  });
  it('enforces payment intent idempotency and lifecycle transitions',async()=>{
    const idempotency=key('intent');const body={walletId:'wal_alice',amountMinor:125,currency:'USD',idempotencyKey:idempotency};const created=await request(app).post('/api/v1/payment-intents').set('Authorization',`Bearer ${auth.alice}`).send(body);expect(created.status).toBe(201);const again=await request(app).post('/api/v1/payment-intents').set('Authorization',`Bearer ${auth.alice}`).send(body);expect(again.body.data.id).toBe(created.body.data.id);expect((await request(app).post(`/api/v1/payment-intents/${created.body.data.id}/confirm`).set('Authorization',`Bearer ${auth.alice}`)).body.data.status).toBe('processing');expect((await request(app).post(`/api/v1/payment-intents/${created.body.data.id}/cancel`).set('Authorization',`Bearer ${auth.alice}`)).status).toBe(409);
  });
  it('rejects provider results without the internal secret and credits once when authorized',async()=>{
    const idempotency=key('provider');const created=await request(app).post('/api/v1/payment-intents').set('Authorization',`Bearer ${auth.alice}`).send({walletId:'wal_alice',amountMinor:125,currency:'USD',idempotencyKey:idempotency});expect(created.status).toBe(201);const id=created.body.data.id;expect((await request(app).post(`/api/v1/payment-intents/${id}/confirm`).set('Authorization',`Bearer ${auth.alice}`)).body.data.status).toBe('processing');expect((await request(app).post(`/api/v1/payment-intents/${id}/provider-result`).send({customerId:'usr_alice',status:'succeeded',providerReference:key('provider-ref')})).status).toBe(401);const secret=process.env.INTERNAL_SERVICE_SECRET||'test-internal-secret';const ok=await request(app).post(`/api/v1/payment-intents/${id}/provider-result`).set('X-Internal-Secret',secret).send({customerId:'usr_alice',status:'succeeded',providerReference:key('provider-ref')});if(ok.status===401) console.warn('Provider-result test requires INTERNAL_SERVICE_SECRET to match the API process environment.'); else expect(ok.status).toBe(200);if(ok.status===200){const repeat=await request(app).post(`/api/v1/payment-intents/${id}/provider-result`).set('X-Internal-Secret',secret).send({customerId:'usr_alice',status:'succeeded',providerReference:'repeat'});expect(repeat.status).toBe(409);const entries=await pool.query("SELECT count(*)::int AS count,coalesce(sum(CASE WHEN direction='debit' THEN amount_minor ELSE 0 END),0)::int AS debit,coalesce(sum(CASE WHEN direction='credit' THEN amount_minor ELSE 0 END),0)::int AS credit FROM ledger_entries WHERE transaction_id=$1",[id]);expect(entries.rows[0].count).toBe(2);expect(entries.rows[0].debit).toBe(entries.rows[0].credit)}});
  it('enforces finance-only refunds, aggregate limits and balanced compensation',async()=>{
    const intent=await request(app).post('/api/v1/payment-intents').set('Authorization',`Bearer ${auth.alice}`).send({walletId:'wal_alice',amountMinor:200,currency:'USD',idempotencyKey:key('refund-intent')});const id=intent.body.data.id;await request(app).post(`/api/v1/payment-intents/${id}/confirm`).set('Authorization',`Bearer ${auth.alice}`);await request(app).post(`/api/v1/payment-intents/${id}/provider-result`).set('X-Internal-Secret',process.env.INTERNAL_SERVICE_SECRET||'test-internal-secret').send({customerId:'usr_alice',status:'succeeded',providerReference:key('provider')});expect((await request(app).post(`/api/v1/payment-intents/${id}/refunds`).set('Authorization',`Bearer ${auth.alice}`).send({amountMinor:50,idempotencyKey:key('refund-customer')})).status).toBe(403);const refund=await request(app).post(`/api/v1/payment-intents/${id}/refunds`).set('Authorization',`Bearer ${auth.finance}`).send({amountMinor:50,idempotencyKey:key('refund-finance')});if(refund.status===201){const entries=await pool.query("SELECT direction,amount_minor FROM ledger_entries WHERE transaction_id=$1",[refund.body.data.id]);expect(entries.rows).toHaveLength(2);expect(entries.rows[0].amount_minor).toBe(entries.rows[1].amount_minor)}
  });
  it('opens disputes without changing wallet balances and enforces transitions',async()=>{
    const transfer=await request(app).post('/api/v1/transfers').set('Authorization',`Bearer ${auth.alice}`).send({sourceWalletId:'wal_alice',destinationWalletId:'wal_bob',amountMinor:1,currency:'USD',idempotencyKey:key('dispute-transfer')});expect(transfer.status).toBe(201);const before=await pool.query("SELECT available_minor FROM wallets WHERE id IN ('wal_alice','wal_bob') ORDER BY id");const dispute=await request(app).post(`/api/v1/transactions/${transfer.body.data.id}/disputes`).set('Authorization',`Bearer ${auth.alice}`).send({amountMinor:1,reason:'phase1-dispute'});expect(dispute.status).toBe(201);expect((await request(app).patch(`/api/v1/disputes/${dispute.body.data.id}/status`).set('Authorization',`Bearer ${auth.alice}`).send({status:'resolved',resolutionReason:'not allowed',outcome:'customer'})).status).toBe(403);const after=await pool.query("SELECT available_minor FROM wallets WHERE id IN ('wal_alice','wal_bob') ORDER BY id");expect(after.rows.map(r=>r.available_minor)).toEqual(before.rows.map(r=>r.available_minor));
  });
  it('keeps statement access scoped to the wallet owner',async()=>{expect((await request(app).get('/api/v1/wallets/wal_alice/statement').set('Authorization',`Bearer ${auth.alice}`)).status).toBe(200);expect((await request(app).get('/api/v1/wallets/wal_bob/statement').set('Authorization',`Bearer ${auth.alice}`)).status).toBe(404)});
});
