---
'@lcabrera/ui': patch
---

A controlled input drawn by a column's `render` keeps its caret. Typing in the middle of a text in a `Table` cell used to move the caret to the end after the first character, because the cell got the new rows and the column's new `render` one render late. Both now reach the cell in the same render as the application's own state.
