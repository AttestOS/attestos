# Every WordPress form plugin needs the server check

channel: tumblr
kind: value

When building and maintaining client sites, especially those on WordPress, it's essential to consider the security of every form. Contact, comment, login, and checkout forms often come from different plugins, each with its own verification method. To ensure the integrity of these forms, server-side verification is crucial. 

List each form on your site and identify the plugin behind it. Then, confirm that each plugin verifies the token on the server, not just on the client side. Testing with the token removed can help you understand how each form handles verification. 

Additionally, consider implementing key handover and domain allowlists to further secure your forms. It's also important to assess the accessibility of any puzzle-based verification methods, as they can sometimes hinder legitimate users. Monitoring verify failures and having a spam incident response plan in place can help mitigate potential issues. By taking these steps, you can significantly enhance the security and reliability of your client's WordPress forms.

#WebDev #WebAgency #Freelance
