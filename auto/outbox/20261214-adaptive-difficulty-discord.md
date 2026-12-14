# Raise the cost only when traffic surges

channel: discord
kind: value

When traffic surges, fixed difficulty can be either annoying or too weak. Measure normal solves per minute, then add work when the rate jumps. Drop back automatically when it calms down. This adaptive approach raises the cost for attackers during an onslaught, while keeping legitimate users unaffected. Consider implementing proof of work, risk scores, and passkeys to enhance security, and ensure server-side token verification is done right with single use, expiry, and informative error codes.
