# Lock site keys to the client's domains

channel: tumblr
kind: value

When building client sites, consider the security of contact forms. Server-side verification on every form can help prevent spam. However, a site key that works on any domain can be borrowed, allowing spammers to target other sites. To prevent this, lock site keys to the client's domains by implementing a domain allowlist. This involves allowlisting production and staging hosts, using separate keys per environment, and removing old domains after a migration. Additionally, consider the accessibility of puzzles, as they can be a barrier for users with disabilities. Monitoring verify failures and having a spam incident response plan in place can also help mitigate potential issues. By taking these steps, you can help protect your clients' sites from spam and ensure a more secure user experience.

#WebDev #WebAgency #Freelance
