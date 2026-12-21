# Raise the cost only when traffic surges

channel: discord
kind: value

When your SaaS signup or free trial gets flooded with fake accounts, fixed difficulty checks can be either annoying for real users or too weak to stop abuse during an attack. To raise the cost for attackers without frustrating users, consider adaptive difficulty. Measure normal solves per minute, add work when the rate jumps, and drop back automatically when it calms down. This approach can be used with proof of work, risk scores, and passkeys to make abuse more expensive without overloading your servers. Check your signup and API key issuance for single-use, expiring tokens and clear error codes to prevent farming.
