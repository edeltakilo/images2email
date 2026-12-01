# images2email - Order Ready to Ship form

A small web form. Enter a customer and order number, pick who to notify (Erik or Kim), optionally attach photos, and press **Send Now**. The email is sent through [SMTPJS](https://smtpjs.com).

Live page: https://edeltakilo.github.io/images2email/

## One-time setup (required before it can send)

The mail server login is **not** stored in this repo. Instead, the form uses an SMTPJS *secure token*, which holds the login in encrypted form and only works from the website address you lock it to.

1. Go to https://smtpjs.com/v3/smtpjs.aspx
2. Enter your mail server details: host `mail.prodeckparts.com`, your mailbox username and password, and the port your mail host uses for SMTP.
3. Under allowed domains, enter `edeltakilo.github.io` so the token cannot be used from any other website.
4. Generate the token and copy it.
5. In `script.js`, replace `PASTE-YOUR-SMTPJS-SECURE-TOKEN-HERE` with the token and commit the change.

A secure token is safe to keep in a public repo. Never put the real mailbox password in this repo.

## Changing who gets the email

Edit the `RECIPIENTS` list at the top of `script.js`. The `FROM_ADDRESS` is also there.

## Notes

- Photos are shrunk to a maximum of 1600 pixels on the longest side before sending, so large phone pictures don't make huge emails.
- The form shows a green message only when SMTPJS confirms the email was sent. Otherwise it shows a red error message.
