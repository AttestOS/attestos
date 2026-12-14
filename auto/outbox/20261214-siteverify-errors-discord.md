# Read the error codes your verify call returns

channel: discord
kind: value

When a verify call fails quietly, it's a hole in your bot check. Read the error codes returned by your server-side verification. Missing-input-secret and invalid-input-response indicate a broken integration, while timeout-or-duplicate suggests a replayed or stale token. Log these codes and alert on spikes to catch potential abuse. This helps prevent signup and free-trial abuse, as well as API key farming. Proper verification involves single-use tokens with expiry, and using risk scores to fork traffic. Consider proof of work, passkeys, and adaptive difficulty to further secure your SaaS.
