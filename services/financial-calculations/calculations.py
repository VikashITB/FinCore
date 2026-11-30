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
def reconcile(opening_minor:int, postings:list[dict])->dict:
    validate_minor(opening_minor)
    debits=0; credits=0
    for p in postings:
        amount=validate_minor(int(p['amount_minor']))
        if p.get('direction')=='debit': debits+=amount
        elif p.get('direction')=='credit': credits+=amount
        else: raise MoneyError('posting direction must be debit or credit')
    closing=opening_minor-debits+credits
    if closing<0: raise MoneyError('reconciliation would create a negative balance')
    return {'opening_minor':opening_minor,'debits_minor':debits,'credits_minor':credits,'closing_minor':closing,'balanced':debits==credits,'posting_count':len(postings)}
def statement(opening_minor:int, postings:list[dict])->dict:
    result=reconcile(opening_minor,postings)
    return {**result,'lines':[{'direction':p['direction'],'amount_minor':int(p['amount_minor'])} for p in postings]}

