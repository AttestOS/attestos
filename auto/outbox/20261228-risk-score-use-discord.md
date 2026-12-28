# Use a risk score to decide the next step, not to block

channel: discord
kind: value

When dealing with signup and free-trial abuse, or API key farming, consider using a risk score as a decision point, not a hard block. A low score can let users proceed, a middle score can trigger email confirmation or a passkey request, and a high score can hold for review. This approach allows for more nuanced handling of potential abuse. Implementing server-side token verification with single use, expiry, and error codes can also help. Additionally, incorporating proof of work and adaptive difficulty can raise the cost of automated attacks, making them less attractive to attackers. By using a risk score as a fork, you can balance security with user experience.
