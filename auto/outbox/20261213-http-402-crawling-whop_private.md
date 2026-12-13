# HTTP 402 lets you charge crawlers instead of blocking them

channel: whop_private
kind: value

### HTTP 402 for Paid Crawling
As a publisher or content-site owner, managing AI crawlers is crucial. Traditionally, `robots.txt` rules have been used to control crawling. However, this method has limitations, especially when dealing with different types of crawlers (training, search, live fetchers).

Verifying crawlers by published IP ranges can help, but it's not foolproof. This is where HTTP 402 comes in - a "Payment Required" status code that allows you to charge crawlers instead of blocking them. By returning 402 with instructions on how to obtain a key, you can meter requests per key and keep search crawlers on their normal path.

AttestOS supports this approach through agent keys and Private Access Tokens. This means you can have more control over who accesses your content and how. For more information on implementing HTTP 402 and managing crawlers, visit the [AttestOS product page](https://attestos-edge.proofhand.workers.dev/go/home?src=m-http-402-crawling).
