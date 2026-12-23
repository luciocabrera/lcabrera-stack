---
'@lcabrera/server': minor
---

Adds temporary passwords under `@lcabrera/server/temporary-passwords/*`: a password that works once and expires, kept in a tenant table the app creates from the SQL in the README.

- `generateTemporaryPassword` makes two random words and four random digits, such as `amber-tundra-4821`. The word list and the digit count are options. The default list is lower-case English with no `i`, `l` or `o` and no accents.
- `createTemporaryPassword` stores only the `hashSecret` hash and answers the password once, with an end the database clock sets 48 hours on unless `lifetimeSeconds` says otherwise.
- `findTemporaryPassword` reads one person's 3 newest rows through `login_temporary_passwords` and checks the password with `isLoginSecretValid`. It always runs 3 checks, one after another, so a lookup takes one place in the login queue and its time shows neither the row count nor the match.
- `countTemporaryPasswordFailure` counts a wrong try in one `UPDATE` that stops at 5, so tries sent at the same time cannot pass the cap.
- `consumeTemporaryPassword` uses a password up in one `UPDATE` that needs it unused, under 5 wrong tries and unexpired by `statement_timestamp()`, so only one call ever gets `true`.
