# Free-trial abuse is a signup-form problem

channel: discord
kind: value

Free-trial abuse often originates from the same signup form used by honest users. Repeat trials can be identified by patterns such as multiple signups from the same IP address or device within a short timeframe. Email verification alone may not be sufficient to prevent this, as attackers can create temporary email addresses or use email address generators. 

To mitigate this, a cost per signup can be introduced that is imperceptible to humans but deters automated scripts. Server-side token verification can also be implemented with single-use tokens, expiry mechanisms, and specific error codes to handle token validation failures. 

Additionally, proof of work can raise the cost of each signup attempt, making it more expensive for attackers to brute-force the system. Risk scores can be used to flag suspicious signups, and passkeys can provide an additional layer of security. Adaptive difficulty can also be employed to adjust the signup process based on the risk score, making it more challenging for attackers while remaining straightforward for legitimate users.
