---
'@lcabrera/ui': patch
---

Argument and option types that only their own module's signatures use are no longer exported from that module. No entry point in `exports` named any of them, so nothing a consumer can import changes, and the public API surface is identical.
