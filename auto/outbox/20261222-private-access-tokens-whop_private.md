# Private Access Tokens prove a device without identifying it

channel: whop_private
kind: value

### Private Access Tokens and Crawler Verification
As a publisher or content-site owner, managing crawler access is crucial. Robots.txt rules can be set per crawler, distinguishing between training, search, and live fetchers. However, verifying crawlers by published IP ranges has its limitations, as not all crawlers publish their IP ranges.

AttestOS offers an alternative with Private Access Tokens (PATs) and agent keys. PATs allow devices to be verified without being identified, providing a secure way to manage crawler access. Agent keys can be used to allow, charge, or block crawlers based on their category.

For sites that require more control, HTTP 402 paid crawling can be implemented, allowing crawlers to access content for a fee. This approach can help reduce unwanted crawling and generate revenue.

By utilizing these features, site owners can better manage crawler access and protect their content. For more information on AttestOS features, visit [https://attestos-edge.proofhand.workers.dev/go/home?src=m-private-access-tokens](https://attestos-edge.proofhand.workers.dev/go/home?src=m-private-access-tokens).
