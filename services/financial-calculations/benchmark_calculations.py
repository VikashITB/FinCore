from time import perf_counter
from calculations import reconcile

postings=[{'direction':'debit' if i%2==0 else 'credit','amount_minor':'125'} for i in range(100000)]
start=perf_counter(); reconcile(125000,postings); elapsed=perf_counter()-start
print(f'reconciled_postings=100000 elapsed_seconds={elapsed:.6f}')
