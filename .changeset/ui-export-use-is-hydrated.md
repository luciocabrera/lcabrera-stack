---
'@lcabrera/ui': minor
---

`useIsHydrated` is exported from `@lcabrera/ui/hooks`. It returns `false` on the server and during hydration and `true` after, the same signal the package's fields and links already use. A component that shows something only the browser knows can render the server's markup until it returns `true`, so the first client render matches the server and hydration reports no mismatch. The hook itself is unchanged.
