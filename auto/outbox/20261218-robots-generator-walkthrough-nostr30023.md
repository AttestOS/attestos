# From blanket rules to per-crawler rules

channel: nostr30023
kind: longform

When deciding what AI crawlers may read on a website, publishers and content-site owners often start with a blanket approach, allowing or disallowing all crawlers with a single rule in their robots.txt file. However, this approach can be overly broad and may not accurately reflect the needs of the website or its users. By moving to a more deliberate approach, using per-crawler rules, website owners can better control what content is available to which crawlers, and under what conditions. This can help to prevent unnecessary crawling, reduce server load, and improve the overall user experience.

## Understanding the Current Robots.txt File
The first step in moving to per-crawler rules is to understand the current robots.txt file. This file is used by websites to communicate with crawlers, telling them which parts of the site are off-limits and which are available for crawling. By examining the current file, website owners can see which crawlers are currently allowed or disallowed, and start to think about how they want to change these rules. It's also important to note that the robots.txt file is not a security mechanism, but rather a way to provide guidance to crawlers about what content is available.

## Splitting Search Crawlers from Training Crawlers
One key distinction to make when creating per-crawler rules is between search crawlers and training crawlers. Search crawlers, such as those used by Google or Bing, are used to index content for search results, while training crawlers are used to gather data for machine learning models. These two types of crawlers have different needs and should be treated differently. By splitting them out into separate rules, website owners can ensure that search crawlers have access to the content they need, while training crawlers are limited to only the content that is necessary for their purposes.

## Adding Answer-Engine Fetchers Deliberately
In addition to search and training crawlers, website owners may also want to consider adding rules for answer-engine fetchers. These are crawlers that are used by services like Siri or Alexa to gather information in response to user queries. By adding these fetchers deliberately, website owners can ensure that their content is available to these services, while also controlling how it is used. This can help to improve the user experience and increase the visibility of the website's content.

## Verifying Crawlers by Published IP Ranges
To ensure that only authorized crawlers are accessing their content, website owners can verify crawlers by their published IP ranges. This involves checking the IP address of the crawler against a list of known IP ranges for that crawler. By doing this, website owners can prevent unauthorized crawlers from accessing their content, and reduce the risk of scraping or other forms of abuse. This approach can be particularly useful for protecting sensitive or high-value content.

## Using HTTP 402 Paid Crawling
For website owners who want to allow crawlers to access their content, but also want to be compensated for the costs of providing that access, HTTP 402 paid crawling can be a useful option. This involves charging crawlers a fee for access to certain content, using the HTTP 402 status code. By using this approach, website owners can generate revenue from their content, while also controlling how it is used. This can be particularly useful for high-value or sensitive content, where the costs of providing access are significant.

## Agent Keys and Private Access Tokens
In addition to verifying crawlers by IP range and using HTTP 402 paid crawling, website owners can also use agent keys and Private Access Tokens to control access to their content. Agent keys are used to identify specific crawlers and control their access to content, while Private Access Tokens are used to provide secure access to content for authorized users. By using these technologies, website owners can create a more secure and controlled environment for their content, and reduce the risk of unauthorized access or abuse.

## Testing with a Validator
Once website owners have created their per-crawler rules, it's essential to test them using a validator. This involves using a tool to check the rules against a set of test cases, to ensure that they are working as intended. By testing their rules, website owners can catch any errors or inconsistencies, and make sure that their content is being accessed in the way they intend. This can help to prevent problems down the line, and ensure that the website is running smoothly and efficiently.

## Monitoring Changes in the Logs
Finally, website owners should monitor their logs to see how their per-crawler rules are affecting their website. By checking the logs, they can see which crawlers are accessing their content, and how often. They can also see if there are any errors or issues with the rules, and make adjustments as needed. By monitoring their logs, website owners can refine their per-crawler rules over time, and ensure that they are getting the best possible results from their website. This can help to improve the user experience, increase the visibility of the website's content, and reduce the risk of abuse or unauthorized access. 

By following these steps and using these technologies, website owners can create a more secure and controlled environment for their content, and improve the overall user experience. Whether you're a publisher, content-site owner, or simply someone who wants to control how your website's content is used, per-crawler rules can be a powerful tool in your arsenal.
