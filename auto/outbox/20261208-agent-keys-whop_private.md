# Give well-behaved agents a key

channel: whop_private
kind: value

### Verifying Crawlers and Managing Access
As a publisher or content-site owner, managing access to your site for AI crawlers is crucial. You can set specific rules in your robots.txt file for different types of crawlers, such as training, search, or live fetchers. 

Verifying crawlers by their published IP ranges helps ensure that only authorized crawlers access your content. For crawlers that do not publish their IP ranges, alternative verification methods are necessary.

Issuing agent keys to well-behaved agents allows you to differentiate between partners and anonymous scrapers. These keys can be rated and metered, and revoked if necessary, without affecting your robots.txt file.

Additionally, HTTP 402 paid crawling and Private Access Tokens provide further options for managing crawler access. 

For more information on managing crawler access and verifying agents, visit [https://attestos-edge.proofhand.workers.dev/go/home?src=m-agent-keys](https://attestos-edge.proofhand.workers.dev/go/home?src=m-agent-keys). By implementing these strategies, you can better control who accesses your site and protect your content.
