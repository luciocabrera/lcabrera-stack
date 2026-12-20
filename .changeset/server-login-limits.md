---
'@lcabrera/server': minor
---

Adds what a login needs besides the stored hash. `rate-limit/create-rate-limiter.util` counts attempts per key in a sliding window, with `retryAfterSeconds`, `giveBack`, an optional total limit and a store interface; its counts live in the memory of one process by default. `rate-limit/get-client-address.util` reads the visitor's address from `X-Forwarded-For`, counting your own proxies from the right. `crypto/is-login-secret-valid.util` checks a secret without blocking the process, accepts every hash `hashSecret` made, and does the same scrypt work when the account does not exist. Its waiting line is bounded, and a full one rejects with `LoginQueueFullError` from `errors/login-queue-full.error`. `isSecretHashValid` now answers `false` when untyped code passes `null` or `undefined` as the hash, where it used to throw a `TypeError`; its types do not change.
