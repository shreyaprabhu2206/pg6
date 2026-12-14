# Security Notes
- SQL injection: parameterized queries only.
- Passwords: Argon2id/bcrypt hashes; never plaintext or reversible encryption.
- Session fixation: regenerate session ID after authentication; secure HttpOnly/SameSite cookies over HTTPS.
- Information disclosure: generic client errors; detailed diagnostics only in protected logs.
- CSRF: maintained CSRF middleware/token validation for state-changing requests; SameSite is defense-in-depth.
- Prototype pollution: schema validation and safe merge; reject dangerous keys.
- Concurrency: in-memory locks cover one process only; use DB transactions/atomic updates in distributed deployments.
- BigInt: define explicit string serialization; JSON.stringify does not serialize BigInt by default.
