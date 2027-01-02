---
'@lcabrera/ui': patch
---

The message of an empty static `Table` stays in the middle of the visible part when the columns are wider than the box. It stood in the middle of all the columns, so in a narrow window its end was cut off. In a parent that shrinks to its content, an empty static table is now 20rem wide instead of as wide as its columns.
