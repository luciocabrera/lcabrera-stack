---
'@lcabrera/ui': patch
---

A pinned settings panel stands beside the rows of a `Table` with `layout='static'`, as it does in the virtual layout. With `shouldFillHeight` it took the whole height and no row was left to see. Without `shouldFillHeight` it stood under the last row, and still does where the table is too narrow for both.
