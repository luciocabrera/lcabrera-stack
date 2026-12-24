---
'@lcabrera/ui': patch
---

A `Form` whose only node is a tab group no longer reserves a scroll bar's width at the end of its tab panels while their fields fit. The panel content now ends where the tab strip and the footer end. The space is reserved once the panels have overflowed, as it is for a form's field list. A standalone `Tabs` keeps its gutter from the first layout, so a fixed-height `Tabs` still scrolls and its content does not shift sideways when a panel starts to overflow.
