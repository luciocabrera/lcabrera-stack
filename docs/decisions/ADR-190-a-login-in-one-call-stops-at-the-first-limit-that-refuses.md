---
governs:
  - server
---

# ADR-190 — A login in one call stops at the first limit that refuses

**Status:** Accepted

**Date:** 2026-12-25

**Issue:** #1794

**Relates to:** [ADR-155](ADR-155-keep-rate-limit-counts-in-process-memory-behind-a-one-step-store.md), [ADR-157](ADR-157-keep-login-sessions-in-the-apps-table-and-let-the-database-clock-end-them.md)

## Context

`@lcabrera/server` published every piece of a login: `createRateLimiter`,
`getClientAddress`, `isLoginSecretValid`, `LoginQueueFullError`, `deleteExpiredSessions`
and `createSession`. The README joined them in one long example, and the steps have
an order that matters: limit by address before limit by email, check the secret even
for an unknown user, give the attempt back after a success or a full check queue, lock
and re-check the user in the transaction that creates the session. Each limiter answers
on its own, so the caller combined the answers and had to remember which attempt to
give back.

The package cannot own the user table. It does not know the table's name, its columns
or how a hash is stored.

## Decision

**`startLoginSession` runs the sequence and answers `started`, `refused`, `busy` or
`limited`.** The user lookup and the lock are functions the caller passes, `findUser`
and `lockUser`, because both read a table the package does not know. `findUser`
answers a `LoginUser`, `{ id, secretHash }`, or `undefined`. `lockUser` gets the
transaction and the user and answers whether the hash is still the one checked. Cookies,
headers and messages stay with the caller.

**`combineRateLimits` asks several limiters as one and stops at the first that
refuses.** The later limiters are not asked. Asking one counts an allowed attempt, and
the memory store keeps every key it has counted, even after a `giveBack`, until it
drops the oldest. A visitor refused by the limit on their address could otherwise
send keys they made up to the limit on email, one request each, until the store drops
the count of a real account. The README already told callers to limit by address first
for this reason; the combined limit keeps that order instead of asking the caller to.

**An attempt an earlier limiter counted is given back when a later one refuses.** One
limiter does not count a refused attempt, so retrying while refused does not lengthen
the wait. The combined limit keeps that rule.

**`retryAfterSeconds` is the wait of the limiter that refused.** When an earlier limit
allows and a later one refuses, that is the larger of the two waits, since an allowed
limit waits 0. When the first limit refuses, the later ones were not asked, so their
waits are unknown, and a client told to come back may then meet the next limit.

**Bad options throw before any limit counts the attempt.** A `lifetimeSeconds` that is
not a whole number, an empty `scope`, a `tenantId` that is not a uuid and an unsafe
`schema` or `table` would otherwise throw inside the transaction, after the check had
used an attempt and a place in the check queue.

## Consequences

- A login built on the helper has the order of the steps right by construction.
- A visitor over the first limit learns only that limit's wait. One over both may be
  refused again by the second limit when the first wait ends.
- `LoginQueueFullError` no longer reaches a caller of the helper. It is the `busy`
  answer.
- A failure of a store, of `findUser`, of `lockUser` or of the database rejects, and the
  attempts already counted stay counted.
- The existing functions are unchanged, so a login written by hand still works.

## Alternatives considered

**Ask every limiter, and answer the largest wait.** Rejected: a visitor refused by the
first limit could put made-up keys into the store of every later one, which is how the
count of a real account gets dropped.

**Take the user table's name and its column names.** Rejected: the lock and the lookup
need the caller's own columns and hash format, and a table name passed in is one more
place a mistake reaches SQL. Functions keep the package out of the caller's schema.

**Throw `LoginQueueFullError` from the helper, as `isLoginSecretValid` does.** Rejected:
the caller would still need a `try` around the call and would have to give the attempt
back, which is the step the helper exists to take over.

## References

- The package's `README.md`, "Limit attempts and check a login"
