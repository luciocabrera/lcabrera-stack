---
'@lcabrera/ui': minor
---

`Agenda` can show that events belong together, and shows more of a long label.

- An event takes an optional `groupId`. Events with the same one, such as one visit with two professionals, get a ring together while either is hovered or focused, and each one's accessible name and tooltip end with "part 1 of 2". An app in another language sets the new `part` text of the `agenda` translations.
- An event's label takes as many lines as its block has room for above the times, instead of always one. It still ends in an ellipsis when it needs more.
