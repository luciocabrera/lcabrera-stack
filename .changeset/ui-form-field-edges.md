---
'@lcabrera/ui': minor
---

A `Form` whose fields are not in a tab group now starts them and its footer buttons on the content edge of the element around it, the same edge as that element's own title or text. Before, the fields sat a scroll bar's width plus `spacing.xxs` inside that edge and the buttons `spacing.sm` inside it, so a form showed three different left edges. The fields list reserves its scroll bar gutter on the inline end edge only, so the start edge no longer moves in by a bar's width, and a bar that appears still does not resize the fields. Its `spacing.xxs` of inline focus-ring room is cancelled by an equal negative margin, and the footer has block padding only.

A form whose only node is a tab group is different: its fields sit inside the tab panel's `spacing.sm` inset, so its footer keeps `spacing.sm` of inline padding and its first button stays in line with them.

The ring room of a form without tabs now comes from the surrounding element's inline padding. Give that element at least `spacing.xxs` of inline padding. A `Modal` that holds such a form should keep its body's inline padding and turn off only the body's scrollbar gutter through `bodyStylex`. With no padding, the list overflows its container by `spacing.xxs` on each side.
