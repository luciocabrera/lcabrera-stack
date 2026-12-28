---
governs:
  - server
---

# ADR-206 — Send email over the provider's HTTP API and answer every failure

**Status:** Accepted

**Date:** 2026-12-28

**Issue:** [#2140](https://github.com/luciocabrera/lcabrera-stack/issues/2140)

## Context

A server that sends email needs to know what to do when a message does not go: try again,
wait for a person, or give up. The provider's errors do not say that. Several of them share
a status, and one name, `validation_error`, covers a wrong key, a sender on an unverified
domain and a bad message.

The provider's error text can repeat what was sent, such as the recipient's address.

## Options considered

1. **SMTP.** Hosting companies often block its ports, so it works on a laptop and not on the
   server. It has no idempotency key either. Rejected.
2. **The provider's SDK.** It adds a dependency for one `POST`, and its errors still have to be
   sorted. Rejected.
3. **`fetch`, throwing typed errors.** Every caller then needs a `catch` that sorts them, and
   one that forgets it loses the message. Rejected.
4. **`fetch`, answering one of four results.** Chosen.

## Decision

**A failure is named after what the caller does next**: `retry`, `blocked` or `refused`. The
`reason` beside it says what happened.

**The provider's error name decides, then the status.** For `validation_error` the status
tells a refused sender apart. A malformed key and an unreadable sender share the status of a
bad message, so there the start of the provider's text decides. The text is read for that and
never passed on.

**An answer this package does not know is `blocked`.** Calling it `refused` would drop a good
message, and calling it `retry` would repeat a request that may never work.

**An accepted message is `sent`, also when its answer cannot be read.** Its `id` is then
`undefined`. Calling it `retry` would send it twice when the retry comes after the provider
has forgotten the key.

**A result never holds text of the provider or of a network error.** It holds our own
sentence, the status and an error name from our own list. The cost is less detail in the log;
the provider's own log has the rest.

**The caller must pass an idempotency key.** Without one, a retry after a timeout can send
twice, and nobody notices until a reader complains.

**A sender with a line break is an incomplete setup, so `blocked`.** The sender is
configuration, and the message can go once it is put right.

**Redirects are not followed**, because following one would hand the message to another
address.

**The HTML wrapper links by parsed origin.** Comparing the start of the text would link
`https://site.example.evil.test`. The link holds the normalised address, so a mail program
that parses addresses differently opens the same page.

## Consequences

- The entry knows one provider. A second one needs its own table of error names behind the
  same results.
- A new error name of the provider falls back to its status until it is added.
- If the provider rewords the two texts, a malformed key or sender is reported as a bad
  message. The shape of both is checked before the request, which makes that rare.
