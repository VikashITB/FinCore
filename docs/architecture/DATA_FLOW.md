# Data flow

Editable source: [`DATA_FLOW.mmd`](DATA_FLOW.mmd).

Customer -> Next.js -> Express JWT middleware -> resource authorization -> transfer service -> wallet validation -> debit/credit entries -> notification/outbox job. Operations users follow the same API boundary with role-scoped routes. Synthetic transaction batches can be sent to FastAPI for heuristic risk analysis.

