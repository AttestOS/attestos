# Raise the cost only when traffic surges

channel: discord
kind: value

When your SaaS signup or API sees a surge in traffic, fixed difficulty checks can be either too weak or too annoying. Adaptive difficulty raises the cost of attempts only when traffic jumps, then drops back when it calms down. To implement this, measure normal solves per minute, add work when the rate spikes, and drop back automatically when it returns to normal. This approach helps prevent abuse without frustrating legitimate users. Consider using proof of work, risk scores, and passkeys to further secure your platform.
