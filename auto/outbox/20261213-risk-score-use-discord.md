# Use a risk score to decide the next step, not to block

channel: discord
kind: value

When dealing with signup and free-trial abuse, consider using a risk score as a decision point, not a hard block. A low score can mean proceeding with the signup, a middle score might require email confirmation or a passkey, and a high score can trigger a review. This approach allows you to balance security with user experience. Implementing server-side token verification with single-use tokens, expiry, and informative error codes can also help. Additionally, proof of work and adaptive difficulty can raise the cost of automated attacks, making them less appealing to attackers. By using these measures in tandem, you can effectively manage risk without overly restricting legitimate users.
