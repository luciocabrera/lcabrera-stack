---
id: send-an-email-and-know-what-to-do-next
lines:
  - application
persona: application-developer
state: met
packages:
  - server
requires: []
issues: []
evidence:
  - type: doc
    ref: packages/server/README.md
  - type: code
    ref: packages/server/src/email/sendEmail.service.ts
  - type: test
    ref: packages/server/src/email/sendEmail.service.test.ts
  - type: test
    ref: packages/server/src/email/to-email-html.util.test.ts
  - type: command
    ref: vp run test:ci
---

# My app sends an email and knows what to do when it does not go

## Statement

I want my server to send an email and tell me what happened. When it does not go, I
need to know whether to try again, to fix my account, or to give up on that message.
Trying again must not send it twice, my logs must not fill with keys and addresses,
and what a visitor typed must not turn into markup or a link in my name.

## Acceptance

- One exported function sends a message and answers `sent`, `retry`, `blocked` or
  `refused`. It throws for no answer of the provider, no network failure and no
  incomplete setup, which
  `packages/server/src/email/sendEmail.service.test.ts` decides.
- The same test fails when a result repeats a key, a recipient or a body that the
  provider's answer held, and when a call outlives its timeout.
- `packages/server/src/email/to-email-html.util.test.ts` fails when markup in the text
  survives, or when an address of another origin becomes a link.
- `packages/server/README.md` says what to do with each of the four answers, and for
  how long a repeated key is safe.
