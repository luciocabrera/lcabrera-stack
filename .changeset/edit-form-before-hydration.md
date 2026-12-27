---
'@lcabrera/ui': patch
---

A `Form` in `edit` mode can be submitted before the page has hydrated, and with JavaScript off. Its submit button arrived disabled in the server markup; now it is disabled for an unchanged form only after hydration.
