# Your server logs already say who is reading

channel: whop_private
kind: value

Before writing rules for AI crawlers, it's essential to understand who is visiting your site. Your server logs can provide valuable insights into which crawlers are actually visiting and what they're fetching. To get started, group your logs by user agent and path to identify patterns. 

Then, verify the claimed crawlers against their published IP ranges to ensure they're legitimate. Be cautious of fetchers that ignore robots.txt rules, as they may be scraping your content without permission. 

Training, search, and live fetchers have different needs and behaviors. Training crawlers may fetch large amounts of data, while search crawlers focus on indexing specific pages. Live fetchers, on the other hand, may request updated content frequently. 

By understanding these differences and monitoring your logs, you can create effective rules for your site. For more control, consider using tools like HTTP 402 paid crawling, agent keys, or Private Access Tokens. Learn more about managing crawlers and protecting your site at https://attestos-edge.proofhand.workers.dev/go/home?src=m-crawl-logs.
