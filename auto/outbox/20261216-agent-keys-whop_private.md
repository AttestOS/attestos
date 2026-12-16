# Give well-behaved agents a key

channel: whop_private
kind: value

When managing crawler access, consider the type of agent and its purpose. Training, search, and live fetchers have different requirements. Verifying crawlers by published IP ranges can help ensure only authorized agents access your content. 

For partners, issuing agent keys separates authorized agents from anonymous scrapers. These keys can be rated and metered, allowing you to control access and revoke keys without modifying robots.txt. 

Additionally, HTTP 402 paid crawling enables you to charge for access, while Private Access Tokens provide an extra layer of security. By implementing these measures, you can effectively manage crawler access and protect your site's content. 

For more information on managing crawler access and securing your site, visit the [AttestOS product page](https://attestos-edge.proofhand.workers.dev/go/home?src=m-agent-keys). By taking control of crawler access, you can better protect your site and its content.
