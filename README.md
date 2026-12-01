# images2email - Order Ready to Ship form

A small web form. Enter a customer and order number, pick who to notify (Erik or Kim), optionally attach photos, and press **Send Now**. The email is sent through [FormSubmit.co](https://formsubmit.co), a free service that needs no account or password.

Live page: https://edeltakilo.github.io/images2email/ (hosted with GitHub Pages)

## One-time activation

The first time an email is sent to a new address, FormSubmit emails that address a confirmation link. Click it once and that address is active. Do this for each address in `RECIPIENTS` in `script.js`.

## Changing who gets the email

Edit the `RECIPIENTS` list at the top of `script.js`.

## Notes

- No passwords are stored anywhere in this repo.
- Photos are shrunk to a maximum of 1600 pixels on the longest side before sending. FormSubmit allows up to 10 MB of attachments per email.
- The form shows a green message only when FormSubmit confirms the email was sent. Otherwise it shows a red error message.
- The recipient addresses are visible in the page's code. After activating, FormSubmit can give you a private alias to use in place of the address (see formsubmit.co/documentation).
