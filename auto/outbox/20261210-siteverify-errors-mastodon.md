# Read the error codes your verify call returns

channel: mastodon
kind: value

Verify calls can fail quietly, leaving a hole in bot checks. Log error codes like missing-input-secret, invalid-input-response, and timeout-or-duplicate to identify broken integrations or replayed tokens. Alert on spikes to stay ahead of abuse.
#BotProtection #ServerSideVerification #ProofOfWork
