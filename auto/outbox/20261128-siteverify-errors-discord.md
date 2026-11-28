# Read the error codes your verify call returns

channel: discord
kind: value

When a verify call fails quietly, it's a hole in your bot check. Read the error codes returned by your verify call. Missing-input-secret and invalid-input-response indicate a broken integration, while timeout-or-duplicate suggests a replayed or stale token. Log these codes and alert on a spike to stay on top of potential abuse. Single-use tokens that expire after a short period add an extra layer of security. Consider using risk scores to fork traffic, and implement proof of work to raise the cost of each attempt. Passkeys and adaptive difficulty can also help prevent abuse, such as signup and free-trial abuse or API key farming.
