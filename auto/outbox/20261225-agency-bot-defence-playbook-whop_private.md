# A bot-defence playbook for client sites

channel: whop_private
kind: longform

### Bot Defence for Client Sites
As an agency or freelance developer, building and maintaining secure client sites is crucial. A key aspect of this is defending against contact-form spam. 
One effective approach is to implement server-side verification on every form. This involves using a service like AttestOS to verify user interactions, ensuring that only legitimate users can submit forms.

To streamline this process, consider creating one account per client and using separate keys for each environment. This allows for easy management and monitoring of verify failures. 
It's also essential to establish domain allowlists to control which domains can use your verification keys.

When handing over a site to a client, provide clear notes on how to monitor verify failures and respond to spam incidents. This ensures the client can maintain the site's security.

By following these steps, you can provide your clients with a robust bot-defence setup, protecting their sites from spam and abuse. For more information on server-side verification and bot defence, visit the [AttestOS product page](https://attestos-edge.proofhand.workers.dev/go/home?src=m-agency-bot-defence-playbook).
