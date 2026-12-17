# Raise the cost only when traffic surges

channel: discord
kind: value

Fixed difficulty in proof of work is either annoying users or too weak during an attack. Measure normal solves per minute, then add work when the rate jumps. Drop back automatically when it calms down. This adaptive approach raises the cost for attackers only when traffic surges, reducing friction for honest users. Consider using risk scores to fork traffic, and implement server-side token verification with single use, expiry, and error codes to prevent API key farming. Passkeys can also enhance security.
