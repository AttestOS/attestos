# Use a risk score to decide the next step, not to block

channel: discord
kind: value

When dealing with signup and free-trial abuse, consider using a risk score as a fork, not a block. A low score can let users proceed, a middle score can prompt for email confirmation or a passkey, and a high score can hold for review. This approach allows for more nuanced decision-making. Implementing proof of work and adaptive difficulty can also increase the cost of abuse. Server-side token verification should use single-use tokens with expiry and clear error codes. Passkeys can add an extra layer of security. By using these measures, you can reduce abuse without frustrating legitimate users.
