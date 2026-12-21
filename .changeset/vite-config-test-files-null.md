---
'@lcabrera/vite-config': minor
---

`createLintConfig` exempts test files (`**/*.test.*`, `**/*.spec.*`) from `unicorn/no-null`, so a test can feed the `null` that `formData.get`, `headers.get` or a database row really returns without an `oxlint-disable` comment. Source files are checked as before. An `oxlint-disable-next-line unicorn/no-null` comment in a test file now silences nothing, which this config reports as an error: delete it.

The README now warns that turning a returned `null` into `undefined` leaves `=== null` and `!== null` checks on it quietly wrong, since the rule doesn't report them.
