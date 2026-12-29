-- Proofhand (AttestOS) tenant pool (additive; run once against the `attestos` D1
-- as worker/migrations/0003_tenant_pool.sql — numbering per that folder).
-- Shells are account rows with status='pool' AND pool_state='unclaimed' and a
-- placeholder email (pool-<uuid>@invalid). pw_hash is the fail-closed sentinel
-- 'pool-no-login' (verifyPassword returns false for non-pbkdf2 values), and
-- login/currentAccount already require status='active', so a shell can never
-- sign in. Claim rebinds email + password hash onto the same account id.
-- See tenant-flows/03-proofhand-flow.md.

ALTER TABLE accounts ADD COLUMN pool_state TEXT NOT NULL DEFAULT '';
ALTER TABLE accounts ADD COLUMN pool_tier TEXT NOT NULL DEFAULT '';
ALTER TABLE accounts ADD COLUMN pool_precreated_at TEXT NOT NULL DEFAULT '';

CREATE INDEX IF NOT EXISTS idx_accounts_pool
  ON accounts(pool_state, pool_tier, created_at);
