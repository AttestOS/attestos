# Read the error codes your verify call returns

channel: discord
kind: value

When a verify call fails quietly, it's a hole in your bot check. Read the error codes returned: missing-input-secret and invalid-input-response indicate a broken integration, while timeout-or-duplicate suggests a replayed or stale token. Log these codes and alert on spikes to catch abuse. Single-use, expiring tokens and proof of work can help, but also consider risk scores as a fork in your defense and passkeys for added security. Adaptive difficulty can further deter bots.
