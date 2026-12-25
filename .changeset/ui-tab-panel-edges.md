---
'@lcabrera/ui': patch
---

A `Form` whose only node is a tab group now starts its tab panels' content and its footer's first button on the tab strip's edge, which is the form's own start edge. Before, both sat `spacing.sm` further in than the strip. This is the edge a tab group beside other root nodes already used, so the two layouts now line up the same way. A host that dropped its inline padding for such a form, for example through a `Modal`'s `bodyStylex`, should keep at least `spacing.xxs` of it now: the content sits on the host's edge, and a focused field's ring takes that much room past it. A tab group inside a `group`, a `row` or another tab keeps its inset.

The same form no longer reserves a scroll bar's width at the end of its tab panels while their fields fit. The panel content now ends where the tab strip and the footer end. The space is reserved once the panels have overflowed, as it is for a form's field list. A standalone `Tabs` keeps its gutter from the first layout, so a fixed-height `Tabs` still scrolls and its content does not shift sideways when a panel starts to overflow.
