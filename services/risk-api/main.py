from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel, Field
from collections import Counter
import os

app = FastAPI(title='FinCore Risk Analytics', version='0.1.0')
INTERNAL_SECRET=os.getenv('INTERNAL_SERVICE_SECRET')
class Tx(BaseModel):
    customer_id: str
    amount_minor: int = Field(gt=0)
    currency: str = Field(min_length=3,max_length=3)
    timestamp: str
class RiskRequest(BaseModel): transactions: list[Tx]
def guard(secret):
    if not INTERNAL_SECRET or secret != INTERNAL_SECRET: raise HTTPException(401,'Invalid internal service secret')
@app.get('/health')
def health(): return {'status':'ok','service':'risk-api','simulated':True}
@app.get('/ready')
def ready(): return {'status':'ready'}
@app.post('/v1/risk/analyze')
def analyze(payload: RiskRequest, x_internal_secret: str|None=Header(default=None)):
    guard(x_internal_secret); alerts=[]; counts=Counter(t.customer_id for t in payload.transactions)
    for customer,count in counts.items():
        if count>=3: alerts.append({'customer_id':customer,'type':'velocity','score':min(100,40+count*10),'severity':'medium'})
        if any(t.amount_minor>=100000 for t in payload.transactions if t.customer_id==customer): alerts.append({'customer_id':customer,'type':'large_transaction','score':70,'severity':'high'})
    return {'alerts':alerts,'disclaimer':'Heuristics are decision-support signals, not proof of fraud.'}
@app.post('/v1/risk/customer/{customer_id}')
def customer(customer_id:str,payload:RiskRequest,x_internal_secret:str|None=Header(default=None)):
    guard(x_internal_secret); items=[t for t in payload.transactions if t.customer_id==customer_id]
    return {'customer_id':customer_id,'transaction_count':len(items),'total_minor':sum(t.amount_minor for t in items),'risk_level':'medium' if len(items)>=3 else 'low'}

