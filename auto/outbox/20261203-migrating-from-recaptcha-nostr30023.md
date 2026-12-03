# Moving off reCAPTCHA with a small diff

channel: nostr30023
kind: longform

When a small SaaS product opens its doors to new users, it is not uncommon for the founders to be caught off guard by the sheer volume of abuse that can come their way. Signup and free-trial abuse can be particularly problematic, as it not only wastes resources but also undermines the trust that legitimate users have in the platform. API key farming is another issue that can arise, where malicious actors attempt to generate and exploit large numbers of API keys to gain unauthorized access to the system. To combat these threats, server-side token verification is essential, and it must be done correctly to be effective.

## Understanding Server-Side Token Verification
Server-side token verification involves checking the tokens sent by clients to ensure they are valid and have not been tampered with. This is typically done using a combination of single-use tokens, expiry mechanisms, and error codes to handle invalid or expired tokens. Single-use tokens ensure that even if a token is intercepted, it cannot be reused, while expiry mechanisms limit the window of opportunity for attackers to exploit a token. Error codes provide a way to handle invalid or expired tokens in a way that is both secure and user-friendly.

## The Importance of Proof of Work
Proof of work is a mechanism that requires clients to perform a certain amount of computational work before being granted access to a resource. This can be an effective way to slow down automated attacks, as it increases the cost of each attempt. While it is not a foolproof solution, proof of work can be a useful addition to a defense-in-depth strategy, making it more difficult for attackers to launch large-scale attacks.

## Risk Scores as a Fork in the Road
Risk scores can be used to determine the likelihood that a given request is legitimate or not. By analyzing various factors such as IP address, user behavior, and request patterns, a risk score can be assigned to each request. This score can then be used as a fork in the road, determining whether the request should be allowed to proceed or whether additional verification steps are required. This approach allows for a more nuanced and flexible defense strategy, adapting to the changing threat landscape.

## The Role of Passkeys in Security
Passkeys are a type of authentication token that can be used to verify the identity of users. They are typically stored on the client-side and can be used to authenticate users without the need for passwords. Passkeys can be an effective way to improve security, as they are resistant to phishing attacks and cannot be intercepted or reused. Additionally, passkeys can be used in conjunction with other authentication mechanisms to provide an additional layer of security.

## Adaptive Difficulty in Defense Mechanisms
Adaptive difficulty refers to the ability of a defense mechanism to adjust its level of difficulty in response to changing circumstances. For example, if a large number of requests are coming from a single IP address, the defense mechanism may increase the difficulty of the proof of work required to access the resource. This approach allows the defense mechanism to respond to emerging threats in real-time, making it more difficult for attackers to launch successful attacks.

## Migrating from reCAPTCHA to a New Solution
For many SaaS products, reCAPTCHA has been the go-to solution for preventing abuse. However, migrating to a new solution can be a daunting task, especially for small teams with limited resources. Fortunately, many modern solutions offer a similar API to reCAPTCHA, making it easier to swap out the old solution for a new one. By simply replacing the script tag and updating the server-side verification call, it is possible to migrate to a new solution with minimal disruption to users.

## Verifying API Keys and Tokens
Verifying API keys and tokens is a critical step in preventing abuse and ensuring the security of a SaaS product. This involves checking the API key or token sent with each request to ensure it is valid and has not been tampered with. By using a combination of single-use tokens, expiry mechanisms, and error codes, it is possible to ensure that only authorized users have access to the system. Additionally, risk scores and adaptive difficulty can be used to further enhance the security of the system, making it more difficult for attackers to launch successful attacks.

## Implementing a Defense-in-Depth Strategy
A defense-in-depth strategy involves using multiple layers of defense to protect a SaaS product from abuse. This can include proof of work, risk scores, passkeys, and adaptive difficulty, as well as other mechanisms such as IP blocking and rate limiting. By using a combination of these mechanisms, it is possible to create a robust defense strategy that can adapt to emerging threats in real-time. While no solution is foolproof, a defense-in-depth strategy can make it much more difficult for attackers to launch successful attacks, protecting the security and integrity of the SaaS product.

The key to preventing abuse and ensuring the security of a SaaS product is to use a combination of mechanisms that work together to provide a robust defense strategy. By understanding the importance of server-side token verification, proof of work, risk scores, passkeys, and adaptive difficulty, it is possible to create a system that can adapt to emerging threats in real-time, making it more difficult for attackers to launch successful attacks. Whether migrating from reCAPTCHA or implementing a new solution from scratch, the goal is to create a system that is both secure and user-friendly, providing a safe and trustworthy experience for legitimate users.
