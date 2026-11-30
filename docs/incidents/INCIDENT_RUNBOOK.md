# Incident runbook

Duplicate webhook: verify signature, deduplicate provider event ID, and inspect the linked payment. Mismatched settlement: freeze reconciliation item, preserve provider payload, and create a compensating entry only after review. Unbalanced posting: reject before commit and alert operations. Latency/worker failure: inspect health and retry metrics; never retry a non-idempotent provider call without its idempotency key. Suspicious activity: treat risk output as a signal, not proof, and route to operations review. Reversal: append a compensating transaction and preserve original history.

