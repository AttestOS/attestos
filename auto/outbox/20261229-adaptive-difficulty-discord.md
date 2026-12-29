# Raise the cost only when traffic surges

channel: discord
kind: value

When your SaaS signup or free trial gets hit with abuse, fixed difficulty defences can be either annoying to genuine users or too weak to stop the attack. A better approach is to raise the cost only when traffic surges. Measure normal solves per minute, add work when the rate jumps, and drop back automatically when it calms down. This adaptive difficulty helps prevent API key farming and server-side token verification issues. Consider using proof of work, risk scores, and passkeys to enhance security, and ensure your token verification is done right with single use, expiry, and informative error codes.
