# AI crawlers have names you can write rules for

channel: whop_private
kind: value

You can write rules in robots.txt to address training crawlers and answer-engine fetchers separately. This allows you to permit one type of crawler while disallowing the other, per section. 

For instance, training crawlers can be distinguished from live fetchers acting for a user. Live fetchers typically have a user-agent string that indicates they are acting on behalf of a user, whereas training crawlers may have a distinct user-agent string or may be identified by their IP address.

To verify crawlers, you can check their published IP ranges. However, not all AI crawlers publish their IP ranges, which can make verification challenging. 

AttestOS provides features like agent keys and Private Access Tokens to help manage crawler access. The free scanner at https://attestos-edge.proofhand.workers.dev/go/scanner?src=m-robots-ai-user-agents can also help you determine which CAPTCHA a page shows and how its robots.txt treats AI crawlers. 

By writing targeted rules in robots.txt and utilizing these features, you can better control which AI crawlers can access your content. This can help prevent unnecessary crawling and reduce the load on your servers. For more information on managing crawler access, visit https://attestos-edge.proofhand.workers.dev/go/home?src=m-robots-ai-user-agents.
