# Use a risk score to decide the next step, not to block

channel: discord
kind: value

When dealing with signup and free-trial abuse, or API key farming, consider using a risk score as a decision point, not a hard block. A low score can let users proceed, a middle score can trigger additional verification like email confirmation or a passkey, and a high score can hold the request for review. This approach allows for more nuanced handling of potentially malicious activity. Implementing server-side token verification with single-use tokens, expiry, and informative error codes can also help. Additionally, incorporating proof of work and adaptive difficulty can raise the cost of automated attacks, making them less appealing to attackers. By using a risk score as a fork, you can balance security with user experience.
