---
'@lcabrera/ui': minor
---

A table that loads its rows from the server page by page can now show them as cards. `TableRouteView` takes `layout`, `compactLayout`, `compactBelow`, `viewMode`, `viewSwitchKey`, `features` and `shouldFillHeight`, and `TableLayout` takes `shouldFillHeight`. A static table with an `onLoadMore` now loads its next page when the end of its rows comes near, in the page's own scroll or, with `shouldFillHeight`, in the table's. After a page that fails it stops and shows a "Retry" button. While a page loads it shows the new translation `table.loadingMore`. A static table with rows left to load now sets `aria-rowcount`, also without an `onLoadMore`. An app that types its texts as the complete `Translations` has to add the key.

A `TableLayout` with `layout='static'` and no `shouldFillHeight` is now as tall as its rows. In a parent with a fixed height it was cut off at that height before.

Tests in jsdom can import `createIntersectionObserverFake` from `@lcabrera/ui/utils/tests/createIntersectionObserverFake.util` to reach the end of a paged list by hand: `install()` it, then `trigger(true)`.
