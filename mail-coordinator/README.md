# Proofhand-owned private mailbox coordinator (proposed)

A narrow shared Worker, explicitly approved as an exception to the independent-runtime rule. Venture outreach engines remain separate. It cannot send mail, activate itself, modify mailbox limits or remove suppression. It accepts authenticated POST requests only: `reserve`, `consume` and `suppress`. It HMACs addresses before storing them, does not log request bodies, and returns generic errors without addresses. UUIDv4 request IDs are scoped to the calling venture; reservations are single-use, and both allocation and consumption check health and suppression. Failed and abandoned allocations count against quotas conservatively.

The separate Proofhand D1 schema is installed with `enabled=0` and `bootstrap_complete=0`; no mailbox identities, participants, credentials or recipients are populated. Both flags must remain off until full coverage, historical reconciliation, all send-path integrations and owner review are complete. This code alone is not Bidfold parity, and no sender should be enabled merely because the gateway is deployed. No per-venture token has been distributed.

## Safety limitations

- Authenticated venture tokens can submit suppressions, so protect and rotate each separately. There is no unsuppress endpoint. Production needs abuse/rate limiting, alerting, credential lifecycle and independent security review before any customer inputs are used.
- SMTP and D1 cannot be atomic. A stop arriving after consumption but before SMTP is an in-flight race. Unknown results and crashes must not automatically retry; quarantine and reconcile.
- Coverage timestamps must reflect genuinely complete backfill and live coverage across all historical mailboxes, all senders and all inbox sources, not a partial IMAP scan. Manual mail and unintegrated senders invalidate aggregate cap guarantees.
- Sending engines must preserve existing queues on a denied or failed coordination request, use a stable UUID per attempt, handle uncertain outcomes at most once, keep existing venture and provider limits, and maintain all threading/approval controls.
- HMAC hashes remain sensitive, as do incoming addresses; don't log them. No operational database access token should be given to venture workers. Database bindings and secrets are provisioned outside this source tree.
- Current code requires concrete `CLIENT_TOKENS` and a long `HASH_KEY` secret, and a D1 `DB` binding. With missing/malformed credentials it refuses requests. Do not commit those secrets.

Local tests: Node 22 `node --test --no-warnings mail-coordinator/tests/*.test.mjs` exercises synthetic rows only. D1's disabled state and SQL support were separately probed; real D1 concurrency and full integration are not tested.

The draft gateway also accepts `{domain, reason}` in place of `{recipient, reason}` on `/suppress` and HMACs the normalized domain; both fields together are rejected. This permits a venture to propagate explicit domain-wide exclusions. It is proposed only: this increment has not been deployed to the disabled gateway. Domain suppression has wider impact and needs authorization policy and abuse review before enabling any client. No automatic unsuppress operation exists.
