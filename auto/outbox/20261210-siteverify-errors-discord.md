# Read the error codes your verify call returns

channel: discord
kind: value

When a verify call fails quietly, it's a hole in your bot check. Read the error codes: missing-input-secret and invalid-input-response mean a broken integration, timeout-or-duplicate means a replayed or stale token. Log these codes and alert on a spike to prevent signup and free-trial abuse, API key farming. Use server-side token verification with single use, expiry, and proof of work to raise the cost of each attempt. Risk scores can be used as a fork, while passkeys and adaptive difficulty add extra layers of security.
