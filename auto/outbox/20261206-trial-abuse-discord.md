# Free-trial abuse is a signup-form problem

channel: discord
kind: value

Free-trial abuse often originates from the same signup form used by honest users. Repeat trials can be identified by patterns such as multiple signups from the same IP address or similar user information. Email verification alone may not be sufficient to prevent this, as attackers can create temporary email addresses or use email address generators. 

To combat this, a cost can be added per signup that is imperceptible to humans, such as a proof of work challenge. This increases the effort required for automated scripts to create multiple accounts, making it more economical for attackers to target other services. Server-side token verification can also be implemented with features like single use, expiry, and specific error codes to handle potential issues. Risk scores can be used to flag suspicious activity, and passkeys can provide an additional layer of security. Adaptive difficulty can be applied to challenges to make them more effective against automated scripts.
