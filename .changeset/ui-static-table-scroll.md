---
'@lcabrera/ui': minor
---

`Table` takes `shouldFillHeight` for the static layout. The table then takes the height of its parent, the rows scroll inside it and the header stays in view. The scroll area is a Tab stop that scrolls with the arrow keys, Page Up, Page Down, Home and End, and a control that takes the focus is scrolled clear of the header. The area is named as the table is, and a table without a name uses the new text `table.scrollArea`. The title bar stays above the rows and the footer scrolls with them. The option does nothing in the virtual layout.

Tables without the option look and behave as before.
