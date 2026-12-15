# Free-trial abuse is a signup-form problem

channel: discord
kind: value

Free-trial abuse often comes through the same signup form as honest users. Repeat trials can be identified by multiple signups from the same IP or device. Email verification alone doesn't stop it, as attackers can use temporary or fake emails. Adding a cost per signup, like proof of work, can help. This cost is negligible for humans but significant for automated scripts. Server-side token verification with single-use tokens, expiry, and error codes can also prevent abuse. Risk scores can be used to flag suspicious signups, and passkeys can provide an additional layer of security. Adaptive difficulty can make it harder for attackers to automate signups. Check your signup form for repeat trials and consider adding these measures to prevent abuse.
