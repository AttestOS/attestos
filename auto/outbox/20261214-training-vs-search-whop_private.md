# Blocking training does not have to block search

channel: whop_private
kind: value

Blocking training data collection does not have to block search crawlers. Search visibility and model training are different decisions with different user agents. 
To manage crawler access, list what each crawler is for: 
- search crawlers like Googlebot index content for search results
- training data crawlers collect data for AI model training
- live fetchers update content in real-time. 
Decide per category, not per company, and review the list when new crawlers appear. 
Verifying crawlers by published IP ranges and using HTTP 402 paid crawling, agent keys, or Private Access Tokens can help control access. 
This approach allows publishers to balance search visibility with data protection. 
For more on managing crawler access, visit [https://attestos-edge.proofhand.workers.dev/go/home?src=m-training-vs-search](https://attestos-edge.proofhand.workers.dev/go/home?src=m-training-vs-search).
