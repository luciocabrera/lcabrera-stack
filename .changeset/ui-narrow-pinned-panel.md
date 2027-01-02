---
'@lcabrera/ui': patch
---

A settings panel of a `Table`, of the table or of a column, can be pinned only while the table is at least 46rem wide, which leaves its rows 20rem. In a narrower table a pinned panel covered the rows and its close button was cut off. There the panel now has no pin button and opens as an ordinary one, also when a pin is saved. The saved pin is kept, and applies again when the table is wide. The width that counts is the table's, not the window's.

A pinned panel is also never drawn so wide that less than 20rem is left for the rows.

In the static layout, the focus ring of a table with `shouldFillHeight` goes around the table and no longer around its pinned panel. A table without `shouldFillHeight` keeps its border around its rows when the pinned panel is taller.

`SidePanelHeaderToolbar` shows no pin button when `onTogglePin` is left out.
