from decimal import Decimal
from calculations import transfer_fee,simple_interest
def test_fee_rounds(): assert transfer_fee(10000)==100
def test_interest(): assert simple_interest(10000,Decimal('0.10'),365)==1000

