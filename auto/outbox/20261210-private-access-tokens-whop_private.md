# Private Access Tokens prove a device without identifying it

channel: whop_private
kind: value

### Private Access Tokens and Crawler Verification
As a publisher or content-site owner, managing crawler access is crucial. Private Access Tokens (PATs) offer a way to verify devices without identifying them. An issuer signs a token after checking the device, and your site verifies the signature. 

This approach is useful as a first check before presenting more robust verification methods. However, it's essential to understand where PATs work and where they don't. For instance, PATs depend on issuers that are not public for every device.

In addition to PATs, verifying crawlers by published IP ranges is another effective method. This approach allows you to control which crawlers can access your content. You can also use HTTP 402 paid crawling and agent keys to manage access.

When it comes to robots.txt rules, it's vital to differentiate between training, search, and live fetchers. By understanding the types of crawlers and their purposes, you can create more targeted rules to protect your content.

For more information on managing crawler access and verifying devices, visit the [AttestOS product page](https://attestos-edge.proofhand.workers.dev/go/home?src=m-private-access-tokens). By implementing these strategies, you can better control who accesses your content and protect your site from unwanted crawlers.
