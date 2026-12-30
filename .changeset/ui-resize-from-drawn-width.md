---
'@lcabrera/ui': patch
---

Resizing a column of a static `Table` starts from the width it is drawn at. It started from the stored width, so a column that had grown with its content first jumped narrower. In a grouped table, the group columns stay pinned after a resize.
