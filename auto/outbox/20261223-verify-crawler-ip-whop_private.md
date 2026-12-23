# A user agent string is a claim, not an identity

channel: whop_private
kind: value

### Verifying Crawler IPs
A user agent string is a claim, not an identity. Anyone can send a crawler's user agent, but the published IP ranges confirm it. Several crawler operators publish their address ranges, allowing you to match the address before granting crawler treatment.

To manage crawlers on your site, consider the following:
* Train and test crawlers have different needs than search and live fetchers
* Verify crawlers by checking their IP addresses against published ranges
* For crawlers without published ranges, it's best to say so and not grant access

Some sites also offer HTTP 402 paid crawling or use agent keys to manage access. AttestOS provides features like these, including Private Access Tokens, to help you control what AI crawlers can read on your site. Learn more about managing crawlers and protecting your forms at https://attestos-edge.proofhand.workers.dev/go/home?src=m-verify-crawler-ip. By verifying crawler IPs, you can ensure that only authorized crawlers access your site.
