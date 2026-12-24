# HTTP 402 lets you charge crawlers instead of blocking them

channel: whop_private
kind: value

### Charging Crawlers with HTTP 402
Publishers can now charge crawlers instead of blocking them using HTTP 402. This method allows for paid crawling, providing an alternative to traditional blocking methods.

#### Verifying Crawlers
Crawlers can be verified by their published IP ranges. However, not all crawlers publish their IP ranges, making verification challenging.

#### Agent Keys and Private Access Tokens
AttestOS offers agent keys and Private Access Tokens to manage crawler access. Agent keys can be used to meter requests, while Private Access Tokens provide secure access control.

#### Implementation
To implement paid crawling, return HTTP 402 with instructions on how to obtain a key. This approach keeps search crawlers on their normal path, reducing disruptions. By charging crawlers, publishers can generate revenue from their content. Learn more about managing crawler access on the [AttestOS product page](https://attestos-edge.proofhand.workers.dev/go/home?src=m-http-402-crawling).
