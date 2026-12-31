---
'@lcabrera/ui': minor
---

A table in the virtual layout is one Tab stop, also when its cells hold links, buttons or fields of your own.

- Before, every link in a drawn row was a Tab stop. Now Tab goes to the cell that was used last, and the next Tab leaves the rows.
- Enter on a cell with one link opens the link, as before. In a cell with anything else, or with several controls, Enter goes to the first control. F2 does that in every cell. Tab then goes through the controls of that cell, and Escape goes back to the cell.
- Enter on a cell with several links went to the page of the first one. It now goes into the cell, so the reader can choose.
- A click in a field of a cell keeps the focus in the field. The cell used to take it.

You change nothing in your columns. The static layout keeps the normal tab order. A script or test that finds these controls by `tabindex` sees `-1` while the focus is outside their cell.
