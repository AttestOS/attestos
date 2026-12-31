# HTTP 402 lets you charge crawlers instead of blocking them

channel: whop_private
kind: value

### Charging Crawlers with HTTP 402
Publishers can now charge crawlers instead of blocking them using HTTP 402. This method allows for paid crawling, giving site owners control over who accesses their content. 

To implement this, site owners can return a 402 response with information on how to obtain a key. Metering requests per key helps manage crawler traffic. This approach keeps search crawlers on their normal path, ensuring they can still index content while generating revenue for site owners.

Verifying crawlers by published IP ranges adds an extra layer of security. AttestOS provides tools like agent keys and Private Access Tokens to facilitate this process. By leveraging these features, publishers can optimize their robots.txt rules for different types of crawlers, such as training, search, or live fetchers. 

Visit https://attestos-edge.proofhand.workers.dev/go/home?src=m-http-402-crawling to learn more about managing crawler access and implementing paid crawling on your site.
