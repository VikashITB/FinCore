from decimal import Decimal
from calculations import transfer_fee,simple_interest,reconcile,statement
def test_fee_rounds(): assert transfer_fee(10000)==100
def test_interest(): assert simple_interest(10000,Decimal('0.10'),365)==1000
def test_reconciliation_is_balanced():
    postings=[{'direction':'debit','amount_minor':125},{'direction':'credit','amount_minor':125}]
    r=reconcile(1000,postings)
    assert r['balanced'] is True
    assert r['closing_minor']==1000
def test_statement_contains_posting_lines():
    s=statement(500,[{'direction':'credit','amount_minor':50}])
    assert s['closing_minor']==550
    assert s['lines']==[{'direction':'credit','amount_minor':50}]

