# Blocking training does not have to block search

channel: whop_private
kind: value

Blocking training data collection does not necessarily mean blocking search crawlers. Search visibility and model training are distinct decisions, each with its own set of user agents. 

To manage crawler access, review the purpose of each: search crawlers like Googlebot index content for search results, while training crawlers gather data for AI model training. Live fetchers, on the other hand, retrieve content in real-time. 

Decide which categories to allow or block, rather than making decisions based on individual companies. Verify crawlers using published IP ranges to ensure only authorized access. For paid crawling, consider using HTTP 402 to charge for access, or issue agent keys for controlled access. Private Access Tokens can also be used to authenticate and authorize crawlers.

Regularly review your robots.txt rules as new crawlers emerge. This approach allows for fine-grained control over which crawlers can access your content, balancing search visibility with data protection. For more information on managing crawler access and verifying user agents, visit the [AttestOS product page](https://attestos-edge.proofhand.workers.dev/go/home?src=m-training-vs-search).
