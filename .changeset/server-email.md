---
'@lcabrera/server': minor
---

`sendEmail` sends one message through the Resend HTTP API, with no SDK, and answers instead of throwing: `sent`, `retry` for a failure that passes by itself, `blocked` when the account or the server has to be put right first, or `refused` when the message can never go. Every failure has a reason and a text that is safe to log. It takes an idempotency key, so a retry does not send twice, and a timeout that covers the whole answer.

`readEmailConfig` reads the key and the sender from the environment and names what is missing. `toEmailHtml` turns plain text into an HTML message and links only the addresses of your own site, and `escapeHtml` is there for a layout of your own.
