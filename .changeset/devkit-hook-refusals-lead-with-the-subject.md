---
'@lcabrera/devkit': patch
---

The install hook's refusals now open with a short first line, `.pnpmfile.cjs:` followed by the glob or the package it refused, and put the explanation on the next line. pnpm prints a hook failure as one long line followed by a stack trace, so the subject now comes before the detail. A `typescript` peer range the hook cannot read used to fail the install with the range reader's own message, which named neither the hook nor the package; it now names both, and keeps the reader's message as the cause.
