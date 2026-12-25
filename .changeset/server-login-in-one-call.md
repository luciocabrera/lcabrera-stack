---
'@lcabrera/server': minor
---

Add `startLoginSession` (`sessions/start-login-session.util`), which runs a whole login
in one call: it asks each rate limit, looks the user up through a `findUser` you pass,
checks the secret with `isLoginSecretValid`, deletes expired sessions, locks and
re-checks the user through a `lockUser` you pass, and creates the session. It answers
`started` with the token, `refused`, `busy` when the line of checks is full, or
`limited` with `retryAfterSeconds`. Every answer but `limited` carries the user
`findUser` answered. It gives the attempt back to every limit after `started` and
`busy`. It throws a `RangeError` or an `Error` for a bad option before any
limit counts the attempt.

Add `combineRateLimits` (`rate-limit/combine-rate-limits.util`), which asks several
limiters in order as one: it stops at the first that refuses and gives back what the
earlier ones counted, or allows the attempt with one `giveBack` for all of them. The
types `RateLimiter`, `RateLimitCheck` and `LoginUser` are new. No existing function
changes.
