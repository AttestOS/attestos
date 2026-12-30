# Read the error codes your verify call returns

channel: discord
kind: value

When a verify call fails quietly, it's a hole in your bot check. Read the error codes returned by your server-side verify call. Missing-input-secret and invalid-input-response indicate a broken integration. Timeout-or-duplicate suggests a replayed or stale token. Log these codes and alert on spikes to detect potential abuse. This helps prevent signup and free-trial abuse, as well as API key farming. Implementing single-use, expiring tokens and checking error codes can significantly improve security. Consider using proof of work, risk scores, and passkeys to further enhance your bot detection. Adaptive difficulty can also help prevent abuse by adjusting the challenge based on user behavior.
