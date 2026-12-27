---
'@lcabrera/server': minor
---

`planAuditRevert` works out how to undo a change from the change log. Give it one entry or one transaction and the tables that may go back, and it answers the updates, deletes and inserts that put the rows back, in order, or the reason it cannot be done. It locks the rows and writes nothing: your app checks the values and writes them, so the undo is logged and can be undone too.
