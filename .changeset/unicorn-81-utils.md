---
'@lcabrera/utils': patch
---

`formatCurrency` takes its fallback currency as a default parameter instead of `??`. `currency` is typed without `null`, so nothing changes at runtime.
