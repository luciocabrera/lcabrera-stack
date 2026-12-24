---
'@lcabrera/ui': patch
---

In a `Form` whose root holds a `tab` node beside other nodes, the fields in the tab panels now start on the same edge as the tab strip and the footer's first button. Before, the panels kept the `Tabs` inline inset, so those fields started `spacing.sm` further in, and ended as much short at the other edge. A form whose only node is a tab group keeps the inset, and the footer still follows it. A tab inside a `group`, a `row` or another tab keeps it too.
