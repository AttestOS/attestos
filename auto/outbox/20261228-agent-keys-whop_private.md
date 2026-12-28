# Give well-behaved agents a key

channel: whop_private
kind: value

### Agent Keys for Controlled Crawling
As a publisher or content-site owner, managing AI crawlers is crucial. You can separate well-behaved agents from anonymous scrapers by issuing agent keys. This approach allows you to rate and meter usage per key, and revoke access without modifying your robots.txt file.

Training, search, and live fetchers have different requirements. Verifying crawlers by published IP ranges helps, but some crawlers don't publish their ranges. In such cases, agent keys provide an alternative. You can also use HTTP 402 paid crawling for agents that exceed their quotas.

Private Access Tokens offer another layer of control. By issuing tokens, you can grant access to specific resources while keeping others restricted. This approach helps prevent unauthorized scraping and ensures that only authorized agents can access your content.

To learn more about agent keys and controlled crawling, visit the [AttestOS product page](https://attestos-edge.proofhand.workers.dev/go/home?src=m-agent-keys). By implementing these measures, you can better manage AI crawlers and protect your site's content.
