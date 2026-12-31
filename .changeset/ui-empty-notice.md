---
'@lcabrera/ui': minor
---

`emptyNotice` lets an app say why a table is empty when the app filtered the rows itself: `emptyNotice={{ title, message, actions }}` on `Table`, `TableLayout` and `TableRouteView`. The table stays on the page, so its header and a pinned settings panel no longer go away with the last row. It shows only while the table has no failed load and no active filter of its own. Without it nothing changes.
