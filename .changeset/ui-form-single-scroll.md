---
'@lcabrera/ui': patch
---

A `Form` whose root fields mix a `tab` node with other nodes now has one scroll area, the fields list, instead of that list and the tab panel inside it. A `tab` node fills the form's height and scrolls inside only when it is the only node at the root. Any other `tab` node, beside other root nodes or nested inside a group, row or tab, is as tall as its open panel and scrolls with the fields around it.
