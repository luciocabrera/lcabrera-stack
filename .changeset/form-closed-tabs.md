---
'@lcabrera/ui': patch
---

A `Form` with tabs now has the fields of its closed tabs in the server's HTML and in its first render. Before, React rendered them once the browser was idle, so a form submitted early posted only the open tab's fields: required ones came back as empty, and optional ones could be stored as empty.
