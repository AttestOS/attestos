# Lock site keys to the client's domains

channel: tumblr
kind: value

When building client sites, consider the security of contact forms. Server-side verification on every form can help prevent spam. A site key that works on any domain can be borrowed, so it's essential to lock site keys to the client's domains. Allowlisting production and staging hosts, separating keys per environment, and removing old domains after a migration can also help. Additionally, traditional CAPTCHA puzzles can be inaccessible to some users, so it's crucial to consider alternative methods. Monitoring verify failures and having a spam incident response plan in place can also help mitigate potential issues. By taking these steps, you can help protect your clients' sites from spam and ensure a more secure user experience.

#WebDev #WebAgency #Freelance
