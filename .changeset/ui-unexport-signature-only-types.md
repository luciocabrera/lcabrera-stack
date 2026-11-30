---
'@lcabrera/ui': patch
---

Types that only their own module's declarations use are no longer exported from that module. These are argument and option types, prop-value unions and return types. No entry point in `exports` named any of them, so nothing a consumer can import changes, and the public API surface is identical.
