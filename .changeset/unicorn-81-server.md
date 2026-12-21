---
'@lcabrera/server': patch
---

`PersistenceError` and `toGroupKeyTruncations` take their fallbacks for an omitted `message` or `periods` as default parameters instead of `??`. Both inputs are typed without `null`, so nothing changes at runtime.
