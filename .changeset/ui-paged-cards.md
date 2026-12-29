---
'@lcabrera/ui': minor
---

A list whose rows the server pages can show them as cards. `TableRouteView` takes `layout`, `compactLayout`, `compactBelow`, `viewMode`, `viewSwitchKey`, `features` and `shouldFillHeight`, and `TableLayout` takes `shouldFillHeight`. A static table with an `onLoadMore` now loads its next page when the end of its rows comes near, in the page's own scroll or, with `shouldFillHeight`, in the table's. After a page that fails it stops and shows a "Retry" button.

A `TableLayout` with `layout='static'` and no `shouldFillHeight` is now as tall as its rows. In a parent with a fixed height it was cut off at that height before.
