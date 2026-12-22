# Read the error codes your verify call returns

channel: discord
kind: value

When a verify call fails quietly, it's a hole in your bot check. Log error codes like missing-input-secret and invalid-input-response, which indicate a broken integration. Timeout-or-duplicate suggests a replayed or stale token. Alert on spikes in these errors to catch abuse. Single-use, expiring tokens and proof of work can help. Risk scores can also be used to fork traffic, directing suspicious requests to additional checks. Passkeys and adaptive difficulty add more layers of security. Review your server-side token verification to ensure it's done right.
