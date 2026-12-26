# Bots post to the endpoint, not the page

channel: tumblr
kind: value

When building client sites, consider the security of contact forms. Hiding the form does nothing if the endpoint accepts any POST. Bots can still post to the endpoint, bypassing the form. To prevent this, require a fresh token on each form submission and reject missing tokens with a clear error. Find your form endpoints and ensure they're secure. Server-side verification on every form submission can also help. Additionally, consider key handover and domain allowlists to restrict access. It's also important to note that image puzzles can be inaccessible to some users, so consider alternative methods. Monitoring verify failures and having a spam incident response plan in place can help mitigate issues. By taking these steps, you can help protect your clients' sites from contact-form spam.

#WebDev #WebAgency #Freelance
