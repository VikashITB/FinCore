from fastapi.testclient import TestClient
from main import app
def test_velocity():
    c=TestClient(app); r=c.post('/v1/risk/analyze',json={'transactions':[{'customer_id':'c1','amount_minor':10,'currency':'USD','timestamp':'now'}]*3}); assert r.status_code==200; assert r.json()['alerts'][0]['type']=='velocity'

