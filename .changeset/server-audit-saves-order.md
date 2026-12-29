---
'@lcabrera/server': minor
---

`readAuditSaves` takes `order: 'oldest'` to read the change log from its oldest save to its newest. `nextCursor` and `before` continue in the order asked for, and without the option nothing changes.
