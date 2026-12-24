---
'@lcabrera/server': patch
---

`selectGroupedRows` asks for the grouping capabilities of a read's joined sources one at a time. A grouped read runs on one client, its own transaction or the caller's `tx`, and it used to send those lookups to that client at once. pg queues a query sent to a client that is already running one, and warns that its next major version refuses it.
