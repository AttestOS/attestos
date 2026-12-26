# Read the error codes your verify call returns

channel: discord
kind: value

When a verify call fails quietly, it's a common hole in bot checks. Read the error codes returned by your siteverify call. Missing-input-secret and invalid-input-response indicate a broken integration, while timeout-or-duplicate suggests a replayed or stale token. Log these codes and alert on spikes to detect potential abuse. This helps prevent signup and free-trial abuse, as well as API key farming. Implement server-side token verification with single-use, expiry, and error codes for added security. Consider using proof of work, risk scores, and passkeys with adaptive difficulty to further protect your SaaS product.
