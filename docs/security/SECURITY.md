# Security

Passwords are not accepted as real credentials: the local demo adapter recognizes only the documented synthetic password. Access tokens are short-lived JWTs, and API resource checks prevent a customer from submitting a transfer from another customer's wallet. Roles are checked server-side. The displayed MFA state is explicitly simulated and must be replaced with a real provider before production.

Production checklist: rotate secrets, use a managed secret store, persist refresh-token hashes with reuse detection, enforce TLS, add rate limits, redact structured logs, verify webhook HMAC over the raw body, and run dependency scanning.

