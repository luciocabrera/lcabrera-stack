---
'@lcabrera/api': patch
---

`encodeDrillGroup` reads a missing group-path value through a default parameter instead of a `??` fallback. A missing value and a `null` one are still both sent as `null`, so nothing changes at runtime.
