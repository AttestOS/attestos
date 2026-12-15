# Common robots.txt mistakes with AI rules

channel: whop_private
kind: value

When configuring robots.txt rules for AI crawlers, it's essential to consider the type of crawler and its purpose. Training crawlers, search crawlers, and live fetchers have different requirements. A single misconfigured rule can hide your entire site from search engines.

Common mistakes include using `Disallow: /` under the wrong user agent, placing rules after a catch-all group, and not testing the file before deployment. To avoid these errors, verify crawlers by their published IP ranges and consider using HTTP 402 paid crawling or agent keys for more control.

Private Access Tokens, like those offered by AttestOS, can also help manage crawler access. By understanding the different types of crawlers and configuring your robots.txt file accordingly, you can ensure your site is properly indexed while preventing unwanted access. For more information on managing crawler access and protecting your site, visit the [AttestOS product page](https://attestos-edge.proofhand.workers.dev/go/home?src=m-robots-mistakes).
