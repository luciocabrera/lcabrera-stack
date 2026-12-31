---
'@lcabrera/ui': patch
---

The keyboard focus is no longer lost to the page around a settings panel of a `Table`, of the table or of a column. When the panel closes, the focus goes back to the button that opens it, also after the panel was pinned and unpinned. When a pinned panel leaves the table so narrow that it hides that button, the focus goes to "Unpin drawer". When the table gets too narrow for a pin while "Pin drawer" has the focus, it goes to "Close drawer". The focus stays where it is when something else that shows has it.
