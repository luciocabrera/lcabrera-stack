---
'@lcabrera/server': minor
---

`readAuditLog` reads the change log a page at a time, inside the current tenant. Filter by table, row, parent row, person, kind of actor, action, dates or transaction. Every entry has its changes as `{ column, before, after, isRedacted }`, whichever action it was, and `nextCursor` reads on without skipping or repeating entries that share a time.
