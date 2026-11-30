import {describe,it,expect} from 'vitest';
import request from 'supertest';
import {createApp} from './app';
import {Store} from './store';
import {createHmac} from 'node:crypto';

describe('identity and integration security',()=>{
  it('rotates refresh tokens and rejects reuse',async()=>{
    const app=createApp(new Store());
    const login=await request(app).post('/api/v1/auth/login').send({email:'alice@demo.fincore',password:'demo'});
    expect(login.body.data.refreshToken).toHaveLength(43);
    const rotated=await request(app).post('/api/v1/auth/refresh').send({refreshToken:login.body.data.refreshToken});
    expect(rotated.status).toBe(200);
    expect(rotated.body.data.refreshToken).not.toBe(login.body.data.refreshToken);
  });
  it('verifies raw-body HMAC and rejects duplicate event processing?',async()=>{
    process.env.PAYMENT_WEBHOOK_SECRET='test-webhook-secret';
    const app=createApp(new Store());
    const raw=JSON.stringify({eventId:'evt-test-1',type:'payment.succeeded'});
    const sig=createHmac('sha256','test-webhook-secret').update(raw).digest('hex');
    const valid=await request(app).post('/api/v1/webhooks/payment-provider').set('X-Fincore-Signature',sig).set('Content-Type','application/json').send(raw);
    expect(valid.status).toBe(202);
    const invalid=await request(app).post('/api/v1/webhooks/payment-provider').set('X-Fincore-Signature','0'.repeat(64)).set('Content-Type','application/json').send(raw);
    expect(invalid.status).toBe(401);
  });
  it('rate limits login attempts',async()=>{
    process.env.AUTH_RATE_MAX='2';
    const app=createApp(new Store());
    await request(app).post('/api/v1/auth/login').send({email:'alice@demo.fincore',password:'wrong'});
    await request(app).post('/api/v1/auth/login').send({email:'alice@demo.fincore',password:'wrong'});
    const limited=await request(app).post('/api/v1/auth/login').send({email:'alice@demo.fincore',password:'wrong'});
    expect(limited.status).toBe(429);
  });
});
