# Free-trial abuse is a signup-form problem

channel: discord
kind: value

Free-trial abuse often comes through the same signup form as honest users. Repeat trials can be identified by patterns like multiple signups from the same IP or similar user data. Email verification alone may not stop this, as attackers can use temporary or fake emails. Adding a cost per signup, like proof of work, can help - humans won't notice, but bots will. Server-side token verification with single-use tokens, expiry, and clear error codes can also prevent API key farming. Risk scores can be used to flag suspicious signups, and passkeys with adaptive difficulty can provide an additional layer of security.
