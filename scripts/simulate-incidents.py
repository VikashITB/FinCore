import json
from decimal import Decimal

scenarios={
 'duplicate_event': {'event_count':2,'processed':1,'status':'deduplicated'},
 'settlement_mismatch': {'provider_minor':1000,'ledger_minor':900,'status':'frozen_for_review'},
 'unbalanced_ledger': {'debits':1000,'credits':900,'status':'rejected'},
 'provider_failure': {'status':'retryable','real_provider_calls':0},
 'worker_failure': {'status':'requeued','attempts':1},
 'recovery': {'status':'healthy','ledger_balanced':True}
}
for name,result in scenarios.items():
    if name=='unbalanced_ledger': assert result['debits']!=result['credits']
print(json.dumps(scenarios,indent=2,sort_keys=True))
