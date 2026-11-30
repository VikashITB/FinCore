from decimal import Decimal, ROUND_HALF_UP
class MoneyError(ValueError): pass
def validate_minor(amount:int, currency:str='USD')->int:
    if not isinstance(amount,int) or amount<0: raise MoneyError('amount must be a non-negative integer minor unit')
    if currency not in {'USD','EUR','GBP','INR'}: raise MoneyError('unsupported currency')
    return amount
def transfer_fee(amount_minor:int, rate=Decimal('0.01'), minimum=Decimal('25')) -> int:
    validate_minor(amount_minor); fee=(Decimal(amount_minor)*rate).quantize(Decimal('1'),rounding=ROUND_HALF_UP); return max(int(fee),int(minimum))
def simple_interest(principal_minor:int, annual_rate:Decimal, days:int)->int:
    validate_minor(principal_minor)
    if days<0: raise MoneyError('days must be non-negative')
    return int((Decimal(principal_minor)*annual_rate*Decimal(days)/Decimal(365)).quantize(Decimal('1'),rounding=ROUND_HALF_UP))

