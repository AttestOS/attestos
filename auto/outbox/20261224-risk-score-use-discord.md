# Use a risk score to decide the next step, not to block

channel: discord
kind: value

When dealing with signup and free-trial abuse, or API key farming, consider using a risk score as a decision point, not a hard block. A low score can let users proceed, a middle score can trigger email confirmation or a passkey request, and a high score can hold for review. This approach allows for more nuanced handling of potential abuse. Implement server-side token verification with single use, expiry, and clear error codes to add an extra layer of security. Proof of work can also raise the cost of automated attempts, making it more efficient for attackers to move on. Adaptive difficulty and passkeys can further enhance security. By using a risk score as a fork, you can balance security with user experience.
