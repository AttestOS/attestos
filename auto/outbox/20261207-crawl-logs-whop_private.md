# Your server logs already say who is reading

channel: whop_private
kind: value

Before writing robots.txt rules, it's essential to understand which crawlers are visiting your site and what they're fetching. Grouping server logs by user agent and path can provide valuable insights. Checking claimed crawlers against their published IP ranges can help verify their identity. 

Training, search, and live fetchers have different goals and behaviors. Training fetchers may ignore robots.txt, while search fetchers typically follow the rules. Live fetchers may have varying levels of compliance. 

To manage crawlers effectively, consider the following steps:
* Verify crawlers using their published IP ranges
* Use HTTP 402 to charge for paid crawling
* Implement agent keys for authorized crawlers
* Utilize Private Access Tokens for secure access

By taking these steps, you can better control which crawlers have access to your content and reduce unnecessary traffic. For more information on managing crawlers and protecting your site, visit the [AttestOS product page](https://attestos-edge.proofhand.workers.dev/go/home?src=m-crawl-logs).
