# Your server logs already say who is reading

channel: whop_private
kind: value

Before writing rules for AI crawlers, it's essential to understand who's visiting your site. Your server logs can provide valuable insights. Grouping logs by user agent and path helps identify which crawlers are accessing your content. 

Verifying crawlers by checking their claimed identity against published IP ranges is crucial. This step ensures that only authorized crawlers can access your site. Some fetchers ignore robots.txt, so it's vital to monitor their activity.

Differentiating between training, search, and live fetchers is also important. Each type of crawler has distinct needs and behaviors. By understanding these differences, you can create targeted rules for your site.

For sites that require more control, HTTP 402 paid crawling and agent keys can be effective solutions. Private Access Tokens, like those offered by AttestOS, provide an additional layer of security. 

By analyzing your server logs and implementing targeted rules, you can better manage AI crawler access to your site. This approach helps protect your content and ensures that only authorized crawlers can access it. For more information on managing AI crawlers and protecting your site, visit the [AttestOS product page](https://attestos-edge.proofhand.workers.dev/go/home?src=m-crawl-logs).
