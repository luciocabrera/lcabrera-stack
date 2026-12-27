---
'@lcabrera/server': minor
---

`readAuditSaves` reads the change log a page of saves at a time: everything one transaction wrote is one save, and it is never split between two pages. It takes the filters of `readAuditLog`, a table order and naming rules that say what a save did, and filters on that name. `isAuditSavesCursor` checks a cursor that comes from an address.
