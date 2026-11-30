import os
os.environ.setdefault('INTERNAL_SERVICE_SECRET','test-internal-secret')
from fastapi.testclient import TestClient
from main import app
def test_velocity():
    c=TestClient(app); r=c.post('/v1/risk/analyze',headers={'x-internal-secret':'test-internal-secret'},json={'transactions':[{'customer_id':'c1','amount_minor':10,'currency':'USD','timestamp':'now'}]*3}); assert r.status_code==200; assert r.json()['alerts'][0]['type']=='velocity'
def test_authorized_service_to_service_request():
    c=TestClient(app); r=c.post('/v1/risk/customer/c1',headers={'x-internal-secret':'test-internal-secret'},json={'transactions':[]}); assert r.status_code==200; assert r.json()['customer_id']=='c1'
def test_missing_or_invalid_internal_secret_is_rejected():
    c=TestClient(app); payload={'transactions':[]}; assert c.post('/v1/risk/analyze',json=payload).status_code==401; assert c.post('/v1/risk/analyze',headers={'x-internal-secret':'wrong'},json=payload).status_code==401

