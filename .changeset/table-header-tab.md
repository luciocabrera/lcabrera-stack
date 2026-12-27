---
'@lcabrera/ui': patch
---

Forward Tab now visits a `Table`'s header controls (sort, column menu) before its rows, and Shift+Tab from after the table enters the rows first. Before, Tab went from the control before the table straight to the first cell, and from a header control past every row. In the virtual layout the grid's entry tab stop is now its first drawn cell; an empty grid keeps it on the `<table>`.
