# Read the error codes your verify call returns

channel: discord
kind: value

When a verify call fails quietly, it's a hole in your bot check. Read the error codes: missing-input-secret and invalid-input-response often mean a broken integration, while timeout-or-duplicate indicates a replayed or stale token. Log these codes and alert on spikes to catch abuse. Single-use, expiring tokens and proof of work can help. Risk scores can fork traffic, and passkeys with adaptive difficulty add another layer. Check your verify calls now.
